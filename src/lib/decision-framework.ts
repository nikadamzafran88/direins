// Multi-Criteria Decision Framework (AHP-based)

export interface DecisionWeights {
  foot_traffic: number
  rent_affordability: number
  competition: number
  parking: number
  demographics: number
}

export const INDUSTRY_PRESETS: Record<string, DecisionWeights> = {
  fnb: {
    foot_traffic: 0.40,
    rent_affordability: 0.25,
    competition: 0.15,
    parking: 0.10,
    demographics: 0.10
  },
  retail: {
    foot_traffic: 0.35,
    rent_affordability: 0.20,
    competition: 0.20,
    parking: 0.15,
    demographics: 0.10
  },
  services: {
    foot_traffic: 0.20,
    rent_affordability: 0.30,
    competition: 0.15,
    parking: 0.25,
    demographics: 0.10
  },
  fitness: {
    foot_traffic: 0.25,
    rent_affordability: 0.25,
    competition: 0.10,
    parking: 0.30,
    demographics: 0.10
  },
  custom: {
    foot_traffic: 0.20,
    rent_affordability: 0.20,
    competition: 0.20,
    parking: 0.20,
    demographics: 0.20
  }
}

export function calculateWeightedScore(
  scores: Record<string, number>,
  weights: DecisionWeights
): number {
  return Math.round(
    (scores.foot_traffic || 0) * weights.foot_traffic +
    (scores.rent_affordability || 0) * weights.rent_affordability +
    (scores.competition || 0) * weights.competition +
    (scores.parking || 0) * weights.parking +
    (scores.demographics || 0) * weights.demographics
  )
}

export function runSensitivityAnalysis(
  baseScores: Record<string, number>,
  baseWeights: DecisionWeights,
  adjustment: number = 0.10
) {
  const results: Array<{ factor: string; increase: number; decrease: number }> = []
  
  Object.keys(baseWeights).forEach((key) => {
    const factor = key as keyof DecisionWeights
    
    // +10% on this factor, redistribute proportionally from others
    const increasedWeights = adjustWeight(baseWeights, factor, adjustment)
    const increasedScore = calculateWeightedScore(baseScores, increasedWeights)
    
    // -10% on this factor
    const decreasedWeights = adjustWeight(baseWeights, factor, -adjustment)
    const decreasedScore = calculateWeightedScore(baseScores, decreasedWeights)
    
    results.push({
      factor: key,
      increase: increasedScore,
      decrease: decreasedScore
    })
  })
  
  return results
}

function adjustWeight(
  weights: DecisionWeights,
  targetFactor: keyof DecisionWeights,
  delta: number
): DecisionWeights {
  const newWeights = { ...weights }
  const otherFactors = Object.keys(weights).filter(k => k !== targetFactor) as Array<keyof DecisionWeights>
  
  // Apply delta to target
  newWeights[targetFactor] = Math.max(0, Math.min(1, weights[targetFactor] + delta))
  
  // Redistribute from others proportionally
  const remaining = 1 - newWeights[targetFactor]
  const originalOthersTotal = otherFactors.reduce((sum, f) => sum + weights[f], 0)
  
  otherFactors.forEach(factor => {
    newWeights[factor] = originalOthersTotal > 0 
      ? (weights[factor] / originalOthersTotal) * remaining 
      : remaining / otherFactors.length
  })
  
  return newWeights
}

// Market Saturation Model
export interface MarketAnalysis {
  total_addressable_market: number
  existing_supply: number
  avg_utilization: number
  unmet_demand: number
  saturation_level: 'underserved' | 'balanced' | 'saturated' | 'oversaturated'
  recommendation: string
}

export function analyzeMarketSaturation(
  population: number,
  similar_competitors: number,
  concept_type: string = 'cafe'
): MarketAnalysis {
  // Capacity assumptions per concept type
  const capacityPerUnit: Record<string, number> = {
    cafe: 2000,      // customers/month
    retail: 1500,
    services: 800,
    fitness: 300
  }
  
  const monthlyCapacity = capacityPerUnit[concept_type] || 1500
  const existingCapacity = similar_competitors * monthlyCapacity
  const demandGap = population * 0.15 - existingCapacity // Assume 15% of population are potential customers
  
  let saturation_level: MarketAnalysis['saturation_level']
  let recommendation: string
  
  if (demandGap < -5000) {
    saturation_level = 'oversaturated'
    recommendation = 'AVOID - Market oversupplied. Existing players operating below capacity.'
  } else if (demandGap < 0) {
    saturation_level = 'saturated'
    recommendation = 'CAUTION - Market near capacity. Only enter with strong differentiation.'
  } else if (demandGap < 5000) {
    saturation_level = 'balanced'
    recommendation = 'VIABLE - Limited unmet demand. Premium positioning required.'
  } else {
    saturation_level = 'underserved'
    recommendation = 'OPPORTUNITY - Clear unmet demand. Good market entry conditions.'
  }
  
  return {
    total_addressable_market: population,
    existing_supply: similar_competitors,
    avg_utilization: 0.85,
    unmet_demand: Math.max(0, demandGap),
    saturation_level,
    recommendation
  }
}

// Monte Carlo Financial Simulation
export interface MonteCarloResult {
  p10: number
  p50: number
  p90: number
  mean: number
  std_dev: number
  bankruptcy_probability: number
}

export function runMonteCarloSimulation(
  baseTraffic: number,
  baseConversion: number,
  baseTicket: number,
  baseRent: number,
  simulations: number = 10000
): MonteCarloResult {
  const results: number[] = []
  
  // Normal distribution random generator
  const randn = () => {
    let u = 0, v = 0
    while(u === 0) u = Math.random()
    while(v === 0) v = Math.random()
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v)
  }
  
  for (let i = 0; i < simulations; i++) {
    // Add variance to inputs (±20% for traffic, ±30% for conversion, ±15% for ticket)
    const traffic = baseTraffic * (1 + randn() * 0.20)
    const conversion = baseConversion * (1 + randn() * 0.30)
    const ticket = baseTicket * (1 + randn() * 0.15)
    
    const dailyRevenue = traffic * Math.max(0, conversion) * Math.max(0, ticket)
    const monthlyRevenue = dailyRevenue * 30
    
    results.push(monthlyRevenue)
  }
  
  results.sort((a, b) => a - b)
  
  const mean = results.reduce((a, b) => a + b, 0) / results.length
  const variance = results.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / results.length
  const std_dev = Math.sqrt(variance)
  
  // Bankruptcy = can't cover rent (assume RM15k operating costs + rent)
  const totalCosts = baseRent + 15000
  const bankruptCount = results.filter(r => r < totalCosts).length
  
  return {
    p10: results[Math.floor(simulations * 0.10)],
    p50: results[Math.floor(simulations * 0.50)],
    p90: results[Math.floor(simulations * 0.90)],
    mean: Math.round(mean),
    std_dev: Math.round(std_dev),
    bankruptcy_probability: Math.round((bankruptCount / simulations) * 100)
  }
}

// Scenario Modeling
export interface ScenarioResult {
  name: string
  monthly_revenue: number
  break_even_month: number
  year1_profit: number
  verdict: string
}

export function runScenarioAnalysis(
  baseTraffic: number,
  baseConversion: number,
  baseTicket: number,
  baseRent: number
): ScenarioResult[] {
  const scenarios = [
    { 
      name: 'Conservative', 
      traffic_mult: 0.75, 
      conversion_mult: 0.85, 
      ticket_mult: 0.90,
      rent_mult: 1.10 
    },
    { 
      name: 'Baseline', 
      traffic_mult: 1.0, 
      conversion_mult: 1.0, 
      ticket_mult: 1.0,
      rent_mult: 1.0 
    },
    { 
      name: 'Optimistic', 
      traffic_mult: 1.25, 
      conversion_mult: 1.15, 
      ticket_mult: 1.10,
      rent_mult: 0.95 
    }
  ]
  
  return scenarios.map(scenario => {
    const dailyTraffic = baseTraffic * scenario.traffic_mult
    const conversion = baseConversion * scenario.conversion_mult
    const ticket = baseTicket * scenario.ticket_mult
    const rent = baseRent * scenario.rent_mult
    
    const monthlyRevenue = dailyTraffic * conversion * ticket * 30
    const monthlyCosts = rent + 15000 // Operating costs
    const monthlyProfit = monthlyRevenue - monthlyCosts
    
    const setupCost = 150000 // Initial investment
    const breakEvenMonth = monthlyProfit > 0 
      ? Math.ceil(setupCost / monthlyProfit) 
      : 999
    
    const year1Profit = monthlyProfit * 12 - setupCost
    
    let verdict = ''
    if (breakEvenMonth > 18) verdict = '⚠️ High Risk'
    else if (breakEvenMonth > 12) verdict = '~ Caution'
    else if (year1Profit > 100000) verdict = '✓ Excellent'
    else verdict = '✓ Viable'
    
    return {
      name: scenario.name,
      monthly_revenue: Math.round(monthlyRevenue),
      break_even_month: breakEvenMonth,
      year1_profit: Math.round(year1Profit),
      verdict
    }
  })
}

// Temporal Analytics
export interface TemporalProfile {
  hourly_heat: number[] // 24 values, 0-100
  weekday_vs_weekend: Record<string, number>
  seasonal_index: Record<string, number>
  recommended_hours: string
}

export function generateTemporalProfile(area_type: string = 'mixed'): TemporalProfile {
  // Different profiles based on area type
  const profiles: Record<string, { hourly: number[], recommended: string }> = {
    cbd: {
      hourly: [5, 5, 5, 5, 10, 30, 80, 95, 90, 70, 60, 85, 90, 75, 70, 75, 85, 95, 70, 40, 20, 10, 5, 5],
      recommended: '7am-8pm (Mon-Fri peak)'
    },
    residential: {
      hourly: [5, 5, 5, 5, 10, 25, 50, 70, 60, 40, 35, 50, 60, 45, 40, 50, 70, 85, 90, 80, 60, 30, 15, 5],
      recommended: '6am-10pm (Evening peak)'
    },
    shopping: {
      hourly: [5, 5, 5, 5, 5, 10, 20, 35, 55, 75, 85, 90, 95, 90, 85, 80, 85, 90, 95, 85, 60, 30, 10, 5],
      recommended: '10am-10pm (Weekend heavy)'
    },
    mixed: {
      hourly: [10, 10, 10, 10, 15, 30, 60, 80, 75, 60, 55, 70, 75, 65, 60, 65, 75, 85, 80, 60, 40, 25, 15, 10],
      recommended: '7am-9pm (Steady traffic)'
    }
  }
  
  const profile = profiles[area_type] || profiles.mixed
  
  return {
    hourly_heat: profile.hourly,
    weekday_vs_weekend: {
      mon: 85, tue: 90, wed: 95, thu: 90, fri: 100, sat: 110, sun: 95
    },
    seasonal_index: {
      ramadan: 0.70,
      raya: 0.40,
      school_holiday: 1.20,
      monsoon: 0.90,
      normal: 1.0
    },
    recommended_hours: profile.recommended
  }
}
