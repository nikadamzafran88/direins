import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Professional weight configurations
const WEIGHTS = {
  balanced: { score: 0.4, foot_traffic: 0.3, demographic: 0.2, accessibility: 0.1 },
  premium: { score: 0.2, foot_traffic: 0.2, demographic: 0.5, accessibility: 0.1 },
  transit: { score: 0.2, foot_traffic: 0.5, demographic: 0.1, accessibility: 0.2 },
  budget: { score: 0.5, foot_traffic: 0.2, demographic: 0.1, accessibility: 0.2 }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, location_ids, strategy = 'balanced' } = body

    // Validation
    if (!location_ids || !Array.isArray(location_ids) || location_ids.length < 2) {
      return NextResponse.json(
        { error: 'At least 2 locations required for comparison' },
        { status: 400 }
      )
    }

    const data = db.read()
    
    // Fetch locations
    const locations = location_ids.map((id: string) => 
      data.projects.find((p: any) => p.id === id || p.location?.id === id)
    ).filter(Boolean)

    if (locations.length < 2) {
      return NextResponse.json(
        { error: 'One or more locations not found' },
        { status: 404 }
      )
    }

    // Calculate weighted scores
    const w = WEIGHTS[strategy as keyof typeof WEIGHTS] || WEIGHTS.balanced
    const scored = locations.map((loc: any) => {
      const b = loc.location?.breakdown || loc.breakdown || {}
      const weighted_score = 
        (loc.score || 0) * w.score +
        (b.foot_traffic_score || 0) * w.foot_traffic +
        (b.demographic_score || 0) * w.demographic +
        (b.accessibility_score || 0) * w.accessibility
      
      return { ...loc, weighted_score: Math.round(weighted_score) }
    })

    // Determine winner
    const winner = scored.reduce((prev: any, current: any) => 
      (prev.weighted_score > current.weighted_score) ? prev : current
    )

    const winner_breakdown = winner.location?.breakdown || winner.breakdown || {}
    
    // Generate explainable reasoning
    const reasons = []
    if (winner_breakdown.foot_traffic_score > 80) {
      reasons.push(`High foot traffic (${winner_breakdown.foot_traffic_score}/100) supports volume model`)
    }
    if (winner_breakdown.demographic_score > 80) {
      reasons.push(`Premium demographic match (${winner_breakdown.demographic_score}/100)`)
    }
    if (winner_breakdown.accessibility_score > 80) {
      reasons.push(`Transit accessibility (${winner_breakdown.accessibility_score}/100)`)
    }

    const comparison = {
      id: `comp_${Date.now()}`,
      type: 'comparison',
      name: name || `${strategy.charAt(0).toUpperCase() + strategy.slice(1)} Analysis`,
      strategy,
      location_ids,
      locations: scored.map((s: any) => ({
        id: s.id || s.location?.id,
        name: s.name,
        score: s.score || s.location?.score,
        weighted_score: s.weighted_score,
        address: s.location?.address,
        breakdown: s.location?.breakdown || s.breakdown
      })),
      winner_id: winner.id || winner.location?.id,
      winner_name: winner.name,
      recommendation: {
        weighted_score: winner.weighted_score,
        strategy_used: strategy,
        reasoning: reasons.length > 0 ? reasons : ['Balanced performance across metrics'],
        summary: `${winner.name} is recommended with weighted score ${winner.weighted_score} using ${strategy} strategy.`,
        risk_factors: winner_breakdown.competition_score < 60 ? ['High competition density - differentiation required'] : [],
        all_scores: scored.map((s: any) => ({
          name: s.name || s.location?.name,
          weighted: s.weighted_score,
          original: s.score || s.location?.score
        }))
      },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    // Persist to database
    data.comparisons = data.comparisons || []
    data.comparisons.push(comparison)
    db.write(data)

    console.log(`✅ Comparison saved: ${comparison.name} (Winner: ${comparison.winner_name})`)

    return NextResponse.json({ 
      success: true, 
      comparison,
      message: 'Analysis completed successfully'
    })

  } catch (err: any) {
    console.error('Comparison API Error:', err)
    return NextResponse.json(
      { error: 'Failed to save comparison', details: err.message },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const data = db.read()
    return NextResponse.json({ 
      comparisons: data.comparisons || [],
      count: (data.comparisons || []).length
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
