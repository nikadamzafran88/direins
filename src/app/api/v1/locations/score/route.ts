import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

const INDUSTRY_BENCHMARKS = {
  cafe: { conversion: 0.035, ticket: 28, ideal_traffic: 'morning_evening', rent_max_ratio: 0.20 },
  restaurant: { conversion: 0.04, ticket: 45, ideal_traffic: 'lunch_dinner', rent_max_ratio: 0.18 },
  retail: { conversion: 0.08, ticket: 85, ideal_traffic: 'weekend', rent_max_ratio: 0.12 },
  services: { conversion: 0.02, ticket: 150, ideal_traffic: 'appointment', rent_max_ratio: 0.10 },
  gym: { conversion: 0.015, ticket: 200, ideal_traffic: 'evening', rent_max_ratio: 0.22 }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const lat = parseFloat(searchParams.get('lat') || '0')
    const lng = parseFloat(searchParams.get('lng') || '0')
    const industry = searchParams.get('industry') || 'cafe'
    const mode = searchParams.get('mode') || 'pro'
    const maxBudget = parseInt(searchParams.get('max_rent') || '8000')
    const experience = searchParams.get('experience') || 'first'

    if (!lat || !lng) {
      return NextResponse.json({ error: 'Invalid coordinates' }, { status: 400 })
    }

    // Check cache first
    const cached = db.getLocationByCoords(lat, lng)
    if (cached && mode === 'pro') {
      return NextResponse.json({ status: 'cached', data: cached })
    }

    // Generate analysis
    const baseAnalysis: any = generateAnalysis(lat, lng, industry)
    
    // Add rookie guidance if needed
    if (mode === 'rookie') {
      baseAnalysis.rookie_guidance = generateRookieGuidance(
        baseAnalysis, 
        industry as keyof typeof INDUSTRY_BENCHMARKS,
        maxBudget,
        experience
      )
    }

    // Save to database
    if (!cached) {
      db.saveLocationAnalysis(baseAnalysis)
    }

    return NextResponse.json({
      status: cached ? 'cached' : 'fresh',
      data: baseAnalysis
    })

  } catch (err: any) {
    return NextResponse.json(
      { error: err.message, code: 'ANALYSIS_ERROR' },
      { status: 500 }
    )
  }
}

function generateAnalysis(lat: number, lng: number, industry: string) {
  const seed = Math.abs(Math.sin(lat * 1000) * Math.cos(lng * 1000) * 10000)
  
  const footTraffic = Math.floor(60 + (seed % 40))
  const demographics = Math.floor(55 + ((seed * 1.5) % 45))
  const competition = Math.floor(40 + ((seed * 0.8) % 60))
  const accessibility = Math.floor(50 + ((seed * 1.2) % 50))

  const weights = { foot: 0.35, demo: 0.25, comp: 0.20, access: 0.20 }
  const totalScore = Math.floor(
    footTraffic * weights.foot +
    demographics * weights.demo +
    competition * weights.comp +
    accessibility * weights.access
  )

  // Generate revenue based on industry
  const benchmark = INDUSTRY_BENCHMARKS[industry as keyof typeof INDUSTRY_BENCHMARKS] || INDUSTRY_BENCHMARKS.cafe
  const dailyTraffic = totalScore * 30
  const dailyCustomers = dailyTraffic * benchmark.conversion
  const monthlyRevenue = dailyCustomers * benchmark.ticket * 30
  const estimatedRent = monthlyRevenue * (benchmark.rent_max_ratio * 1.2)

  return {
    id: `loc_${Date.now()}`,
    lat,
    lng,
    score: totalScore,
    industry,
    breakdown: {
      foot_traffic_score: footTraffic,
      demographic_score: demographics,
      competition_score: competition,
      accessibility_score: accessibility
    },
    demographics: {
      population: 25000 + Math.floor(seed * 3),
      avg_income: seed > 5000 ? 'RM 6,000 - 10,000' : 'RM 4,500 - 7,500',
      age_distribution: {
        '18-25': 20 + Math.floor(seed % 15),
        '26-35': 30 + Math.floor((seed * 0.5) % 20),
        '36-50': 25 + Math.floor((seed * 0.3) % 15),
        '50+': 15
      }
    },
    revenue_projection: {
      daily_foot_traffic: Math.floor(dailyTraffic),
      conversion_rate: `${(benchmark.conversion * 100).toFixed(1)}%`,
      daily_customers: Math.floor(dailyCustomers),
      avg_ticket: benchmark.ticket,
      monthly_revenue: Math.floor(monthlyRevenue),
      estimated_monthly_rent: Math.floor(estimatedRent),
      rent_to_revenue_ratio: `${((estimatedRent / monthlyRevenue) * 100).toFixed(1)}%`
    },
    risks: generateRisks(totalScore, footTraffic, competition),
    created_at: new Date().toISOString()
  }
}

function generateRisks(score: number, traffic: number, competition: number) {
  const risks = []
  if (competition < 50) {
    risks.push({
      type: 'high_competition',
      severity: 'high',
      message: 'Many competitors nearby - you\'ll need a strong differentiator',
      icon: '⚠️'
    })
  }
  if (traffic < 70) {
    risks.push({
      type: 'low_traffic',
      severity: 'medium',
      message: 'Lower foot traffic - budget more for marketing',
      icon: '💡'
    })
  }
  if (score < 65) {
    risks.push({
      type: 'beginner_risk',
      severity: 'high',
      message: 'High risk location - experienced operators only',
      icon: '🛑'
    })
  }
  return risks
}

function generateRookieGuidance(
  analysis: any, 
  industry: keyof typeof INDUSTRY_BENCHMARKS,
  maxBudget: number,
  experience: string
) {
  const benchmark = INDUSTRY_BENCHMARKS[industry]
  const rent = analysis.revenue_projection.estimated_monthly_rent
  const rentRatio = rent / analysis.revenue_projection.monthly_revenue
  const isOverBudget = rent > maxBudget
  
  // Determine verdict
  let verdict = 'good'
  if (analysis.score >= 80 && !isOverBudget) verdict = 'excellent'
  else if (analysis.score < 60 || isOverBudget) verdict = 'risky'
  
  // Generate specific advice
  const advice = []
  
  if (isOverBudget) {
    advice.push(`Rent is RM ${(rent - maxBudget).toLocaleString()} over your safe budget. If sales are slow, you might struggle to pay rent.`)
  }
  
  if (analysis.breakdown.competition_score < 50) {
    advice.push('Lots of similar businesses nearby. Ask yourself: Why would customers choose you over them?')
  }
  
  if (analysis.breakdown.foot_traffic_score > 85) {
    advice.push('Great location for impulse purchases! Make sure your storefront is attractive.')
  }
  
  if (experience === 'first' && analysis.score < 70) {
    advice.push('This might be tough for your first business. Consider a location with less risk.')
  }
  
  // Plain English summary
  let summary = ''
  if (verdict === 'excellent') {
    summary = 'This looks like a winner! Good traffic and rent you can afford.'
  } else if (verdict === 'good') {
    summary = 'Decent location, but watch the risks mentioned above.'
  } else {
    summary = 'Be careful - this has some red flags for your situation.'
  }
  
  return {
    verdict,
    one_sentence_summary: summary,
    specific_advice: advice,
    budget_status: isOverBudget ? 'over_budget' : 'within_budget',
    experience_match: experience === 'first' && analysis.score < 65 ? 'too_risky' : 'suitable',
    checklist: generateChecklist(analysis, isOverBudget)
  }
}

function generateChecklist(analysis: any, isOverBudget: boolean) {
  const items = [
    { text: 'Visit at 8am, 2pm, and 7pm to see real crowds', checked: false, critical: true },
    { text: 'Count how many similar shops are within 200m', checked: false, critical: true },
    { text: 'Ask neighboring shops: "Business good?"', checked: false, critical: false },
    { text: 'Check parking availability during peak hours', checked: false, critical: analysis.breakdown.accessibility_score < 70 }
  ]
  
  if (isOverBudget) {
    items.unshift({ 
      text: '⚠️ Negotiate rent down or look elsewhere', 
      checked: false, 
      critical: true 
    })
  }
  
  if (analysis.risks.some((r: any) => r.type === 'high_competition')) {
    items.push({ 
      text: 'Write down 3 ways you\'ll be different from competitors', 
      checked: false, 
      critical: true 
    })
  }
  
  return items
}
