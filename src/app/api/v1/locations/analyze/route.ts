import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { 
  INDUSTRY_PRESETS, 
  calculateWeightedScore, 
  runSensitivityAnalysis,
  analyzeMarketSaturation,
  runMonteCarloSimulation,
  runScenarioAnalysis,
  generateTemporalProfile,
  DecisionWeights
} from '@/lib/decision-framework'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const lat = parseFloat(searchParams.get('lat') || '0')
    const lng = parseFloat(searchParams.get('lng') || '0')
    const industry = (searchParams.get('industry') || 'fnb') as keyof typeof INDUSTRY_PRESETS
    const customWeights = searchParams.get('weights')
    const mode = searchParams.get('mode') || 'pro'
    const maxRentParam = searchParams.get('max_rent')
    const maxRent = maxRentParam ? parseInt(maxRentParam) : null
    
    if (!lat || !lng) {
      return NextResponse.json({ error: 'Invalid coordinates' }, { status: 400 })
    }

    // Parse custom weights if provided
    let weights: DecisionWeights
    if (customWeights) {
      try {
        weights = JSON.parse(decodeURIComponent(customWeights))
      } catch {
        weights = INDUSTRY_PRESETS[industry] || INDUSTRY_PRESETS.fnb
      }
    } else {
      weights = INDUSTRY_PRESETS[industry] || INDUSTRY_PRESETS.fnb
    }

    // First-timers get more conservative weights
    if (mode === 'rookie') {
      weights = {
        ...weights,
        rent_affordability: Math.min(weights.rent_affordability * 1.3, 0.4),
        foot_traffic: Math.min(weights.foot_traffic * 1.1, 0.45)
      }
      // Renormalize
      const sum = Object.values(weights).reduce((a, b) => a + b, 0)
      weights = {
        foot_traffic: weights.foot_traffic / sum,
        rent_affordability: weights.rent_affordability / sum,
        competition: weights.competition / sum,
        parking: weights.parking / sum,
        demographics: weights.demographics / sum
      }
    }

    // Generate base location analysis
    const baseAnalysis = generateLocationAnalysis(lat, lng, industry)
    
    // Apply weighted scoring
    const weightedScore = calculateWeightedScore({
      foot_traffic: baseAnalysis.breakdown.foot_traffic_score,
      rent_affordability: 100 - (baseAnalysis.estimated_rent / 15000 * 100),
      competition: baseAnalysis.breakdown.competition_score,
      parking: baseAnalysis.breakdown.accessibility_score,
      demographics: baseAnalysis.breakdown.demographic_score
    }, weights)

    // Run all analyses
    const sensitivity = runSensitivityAnalysis({
      foot_traffic: baseAnalysis.breakdown.foot_traffic_score,
      rent_affordability: 100 - (baseAnalysis.estimated_rent / 15000 * 100),
      competition: baseAnalysis.breakdown.competition_score,
      parking: baseAnalysis.breakdown.accessibility_score,
      demographics: baseAnalysis.breakdown.demographic_score
    }, weights)

    const marketAnalysis = analyzeMarketSaturation(
      baseAnalysis.demographics.population,
      Math.floor(baseAnalysis.breakdown.competition_score / 20),
      industry
    )

    const monteCarlo = runMonteCarloSimulation(
      baseAnalysis.breakdown.foot_traffic_score * 30,
      0.035,
      industry === 'fnb' ? 28 : industry === 'retail' ? 65 : 100,
      baseAnalysis.estimated_rent
    )

    const scenarios = runScenarioAnalysis(
      baseAnalysis.breakdown.foot_traffic_score * 30,
      0.035,
      industry === 'fnb' ? 28 : industry === 'retail' ? 65 : 100,
      baseAnalysis.estimated_rent
    )

    const temporal = generateTemporalProfile(industry === 'fnb' ? 'mixed' : 'shopping')

    const analysisRecord = {
      id: `anal_${Date.now()}`,
      lat,
      lng,
      industry,
      weights,
      base_score: baseAnalysis.raw_score,
      weighted_score: weightedScore,
      breakdown: baseAnalysis.breakdown,
      demographics: baseAnalysis.demographics,
      market_analysis: marketAnalysis,
      monte_carlo: monteCarlo,
      scenarios,
      temporal,
      sensitivity,
      created_at: new Date().toISOString()
    }

    db.saveLocationAnalysis(analysisRecord)

    // Add rookie-specific fields if in rookie mode
    const responseData: any = {
      ...analysisRecord,
      location: { lat, lng },
      address: baseAnalysis.address,
      estimated_rent: baseAnalysis.estimated_rent
    }

    if (mode === 'rookie') {
      // Add beginner-friendly verdict
      responseData.verdict = weightedScore >= 75 
        ? maxRent && baseAnalysis.estimated_rent > maxRent 
          ? 'Good location but over your rent budget'
          : 'Excellent choice for your first business!'
        : weightedScore >= 60 
          ? 'Good potential, but watch the risks'
          : 'Be careful - this might be tough for beginners'

      // Add rent status
      if (maxRent) {
        const rentRatio = baseAnalysis.estimated_rent / maxRent
        responseData.rent_status = rentRatio > 1 ? 'over_budget' : rentRatio > 0.8 ? 'near_limit' : 'safe'
      }

      // Add rookie-specific warnings
      responseData.rookie_warnings = []
      if (maxRent && baseAnalysis.estimated_rent > maxRent) {
        responseData.rookie_warnings.push(`This rent is RM ${(baseAnalysis.estimated_rent - maxRent).toLocaleString()} over your budget`)
      }
      if (weightedScore < 60) {
        responseData.rookie_warnings.push('Low score - many things working against you here')
      }
      if (baseAnalysis.breakdown.competition_score < 40) {
        responseData.rookie_warnings.push('Lots of competition nearby - hard for a first-timer')
      }

      // Add simple explanation
      responseData.simple_explanation = generateSimpleExplanation(baseAnalysis, industry, maxRent)
    }

    return NextResponse.json({
      success: true,
      data: responseData
    })

  } catch (err: any) {
    console.error('Analysis error:', err)
    return NextResponse.json(
      { error: 'Analysis failed', message: err.message },
      { status: 500 }
    )
  }
}

function generateSimpleExplanation(analysis: any, industry: string, maxRent: number | null): string {
  const parts = []
  
  // Traffic explanation
  const traffic = analysis.breakdown.foot_traffic_score
  if (traffic > 80) parts.push('This area gets lots of foot traffic')
  else if (traffic > 60) parts.push('Decent foot traffic here')
  else parts.push('Not many people walk by this area')

  // Competition
  const comp = analysis.breakdown.competition_score
  if (comp < 50) parts.push('but there are many similar businesses nearby')
  else if (comp > 70) parts.push('and not much competition')

  // Rent
  if (maxRent && analysis.estimated_rent > maxRent) {
    parts.push(`The rent is RM ${(analysis.estimated_rent - maxRent).toLocaleString()} more than you wanted to spend`)
  }

  return parts.join(', ') + '.'
}

function generateLocationAnalysis(lat: number, lng: number, industry: string) {
  const seed = Math.abs(Math.sin(lat * 1000) * Math.cos(lng * 1000) * 10000)
  
  const footTraffic = Math.floor(60 + (seed % 40))
  const demographics = Math.floor(55 + ((seed * 1.5) % 45))
  const competition = Math.floor(40 + ((seed * 0.8) % 60))
  const accessibility = Math.floor(50 + ((seed * 1.2) % 50))
  
  const rawScore = Math.floor((footTraffic + demographics + competition + accessibility) / 4)
  const estimatedRent = 4000 + Math.floor(seed * 1.5)
  
  return {
    raw_score: rawScore,
    breakdown: {
      foot_traffic_score: footTraffic,
      demographic_score: demographics,
      competition_score: competition,
      accessibility_score: accessibility
    },
    demographics: {
      population: 25000 + Math.floor(seed * 3),
      avg_income: seed > 5000 ? 'RM 6,000 - 10,000' : 'RM 4,500 - 7,500'
    },
    estimated_rent: estimatedRent,
    address: `Location at ${lat.toFixed(4)}, ${lng.toFixed(4)}`
  }
}
