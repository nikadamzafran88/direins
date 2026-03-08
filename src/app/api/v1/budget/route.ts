import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Standard CAPEX templates by business type
const CAPEX_TEMPLATES = {
  'third-wave-coffee': {
    equipment: 45000, // Espresso machines, grinders, POS
    renovation: 80000, // Aesthetic build-out
    furniture: 25000, // Seating, tables
    permits_legal: 15000,
    initial_inventory: 10000,
    marketing_launch: 15000,
    working_capital: 20000
  },
  'grab-n-go': {
    equipment: 30000, // POS, auto-brewers
    renovation: 40000, // Minimal build
    furniture: 10000, // Limited seating
    permits_legal: 12000,
    initial_inventory: 8000,
    marketing_launch: 10000,
    working_capital: 15000
  },
  'community-hub': {
    equipment: 35000,
    renovation: 60000, // Comfort focus
    furniture: 35000, // More seating
    permits_legal: 15000,
    initial_inventory: 10000,
    marketing_launch: 20000,
    working_capital: 25000
  }
}

// Monthly OPEX estimates (MYR)
const OPEX_RATES = {
  rent_per_sqft: 8.5, // KL average
  staff_cost_per_head: 3500,
  utilities_monthly: 2500,
  supplies_rate: 0.25, // 25% of revenue
  marketing_monthly: 3000
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { location_id, business_type = 'third-wave-coffee', custom_capex, assumptions } = body

    if (!location_id) {
      return NextResponse.json({ error: 'Location ID required' }, { status: 400 })
    }

    // Fetch location data
    const data = db.read()
    const location = data.projects.find((p: any) => p.id === location_id || p.location?.id === location_id)
    
    if (!location) {
      return NextResponse.json({ error: 'Location not found' }, { status: 404 })
    }

    // Calculate CAPEX
    const template = CAPEX_TEMPLATES[business_type as keyof typeof CAPEX_TEMPLATES] || CAPEX_TEMPLATES['third-wave-coffee']
    const capex = custom_capex || template
    
    const total_capex = Object.values(capex).reduce((a: number, b: any) => a + (b as number), 0 as number)

    // Calculate OPEX based on location characteristics
    const estimated_size_sqft = assumptions?.size_sqft || 800 // Default 800 sqft
    const staff_count = assumptions?.staff_count || 4
    
    const monthly_rent = estimated_size_sqft * OPEX_RATES.rent_per_sqft
    const monthly_staff = staff_count * OPEX_RATES.staff_cost_per_head
    const monthly_utilities = OPEX_RATES.utilities_monthly
    
    // Revenue projection based on location score and foot traffic
    const foot_traffic = location.location?.breakdown?.foot_traffic_score || 70
    const daily_customers = Math.round((foot_traffic / 100) * 150) // 150 max daily
    const avg_ticket = business_type === 'premium' ? 22 : 15 // MYR
    const monthly_revenue = daily_customers * avg_ticket * 30
    
    const monthly_supplies = monthly_revenue * OPEX_RATES.supplies_rate
    const monthly_marketing = OPEX_RATES.marketing_monthly
    
    const total_opex = monthly_rent + monthly_staff + monthly_utilities + monthly_supplies + monthly_marketing
    
    // Financial metrics
    const gross_profit = monthly_revenue - monthly_supplies
    const net_profit = monthly_revenue - total_opex
    const profit_margin = (net_profit / monthly_revenue) * 100
    
    // Break-even (months to recover CAPEX)
    const break_even_months = Math.ceil(total_capex / net_profit)
    
    // 3-year ROI calculation
    const three_year_profit = net_profit * 36
    const roi_3year = ((three_year_profit - total_capex) / total_capex) * 100

    const budget_model = {
      id: `budget_${Date.now()}`,
      location_id,
      location_name: location.name,
      business_type,
      created_at: new Date().toISOString(),
      
      capex: {
        breakdown: capex,
        total: total_capex
      },
      
      opex: {
        monthly: {
          rent: monthly_rent,
          staff: monthly_staff,
          utilities: monthly_utilities,
          supplies: monthly_supplies,
          marketing: monthly_marketing,
          total: total_opex
        },
        annual: total_opex * 12
      },
      
      revenue: {
        assumptions: {
          daily_customers,
          avg_ticket_myr: avg_ticket,
          foot_traffic_score: foot_traffic,
          location_score: location.score
        },
        monthly: monthly_revenue,
        annual: monthly_revenue * 12
      },
      
      profitability: {
        monthly_gross_profit: gross_profit,
        monthly_net_profit: net_profit,
        profit_margin_percent: Math.round(profit_margin * 10) / 10,
        break_even_months: break_even_months > 0 ? break_even_months : 999,
        roi_3year_percent: Math.round(roi_3year * 10) / 10
      },
      
      viability_rating: calculateViabilityRating(location.score, break_even_months, roi_3year),
      
      recommendations: generateFinancialRecommendations(break_even_months, profit_margin, business_type)
    }

    // Save to database
    data.budget_models = data.budget_models || []
    data.budget_models.push(budget_model)
    db.write(data)

    return NextResponse.json({
      success: true,
      budget_model
    })

  } catch (err: any) {
    console.error('Budget API Error:', err)
    return NextResponse.json(
      { error: 'Failed to generate budget', details: err.message },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const location_id = searchParams.get('location_id')
    
    const data = db.read()
    let budgets = data.budget_models || []
    
    if (location_id) {
      budgets = budgets.filter((b: any) => b.location_id === location_id)
    }
    
    return NextResponse.json({
      budgets,
      count: budgets.length
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

function calculateViabilityRating(locationScore: number, breakEven: number, roi: number): string {
  if (breakEven <= 12 && roi > 100 && locationScore >= 80) return 'EXCELLENT'
  if (breakEven <= 18 && roi > 50 && locationScore >= 70) return 'GOOD'
  if (breakEven <= 24 && roi > 0) return 'VIABLE'
  if (breakEven <= 36) return 'RISKY'
  return 'NOT RECOMMENDED'
}

function generateFinancialRecommendations(breakEven: number, margin: number, type: string): string[] {
  const recs = []
  
  if (breakEven > 24) {
    recs.push('⚠️  Extended break-even period - negotiate lower rent or reduce CAPEX')
  }
  if (margin < 15) {
    recs.push('💡 Low margin detected - consider upselling strategies or premium pricing')
  }
  if (type === 'grab-n-go' && breakEven > 12) {
    recs.push('🚀 For high-turnover model, break-even should be <12 months - review location efficiency')
  }
  
  return recs.length > 0 ? recs : ['✅ Financial metrics within healthy parameters']
}
