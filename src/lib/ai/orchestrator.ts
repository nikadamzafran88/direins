// AI Orchestrator for prescriptive consulting
// Supports both Gemini API and fallback rule-based analysis

export const BRAND_ARCHETYPES = {
  'third-wave-coffee': {
    description: 'Artisanal coffee, $6-8 price point, Instagram aesthetic',
    target_psychographics: ['Creatives', 'Millennials', 'Remote workers'],
    optimal_hours: '7AM-7PM',
    peak_times: '9AM, 3PM',
    risks: 'High rent areas may compress margins despite traffic',
    suggested_capex: 180000
  },
  'grab-n-go': {
    description: 'Fast coffee for commuters, $3-5 price point',
    target_psychographics: ['Commuters', 'Office workers', 'Students'],
    optimal_hours: '6AM-6PM',
    peak_times: '8AM, 12PM',
    risks: 'Must be within 50m of transit exit',
    suggested_capex: 120000
  },
  'community-hub': {
    description: 'Local gathering spot, events, loyalty programs',
    target_psychographics: ['Locals', 'Families', 'Seniors'],
    optimal_hours: '8AM-8PM',
    peak_times: 'Steady throughout day',
    risks: 'Requires 6-12 months to build community traction',
    suggested_capex: 150000
  }
} as const

export type BrandType = keyof typeof BRAND_ARCHETYPES

interface LocationData {
  score: number
  address: {
    street: string
    city: string
    neighborhood?: string
  }
  demographics?: {
    avg_income?: string
    population?: number
  }
  transit?: {
    ridership_daily?: number
    distance_meters?: number
  }
  breakdown: {
    foot_traffic_score: number
    demographic_score: number
    competition_score: number
    accessibility_score: number
  }
}

export async function generatePrescriptiveReport(
  location: LocationData,
  brandType: BrandType = 'third-wave-coffee'
): Promise<any> {
  const archetype = BRAND_ARCHETYPES[brandType]
  
  // Try Gemini API if available
  try {
    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.length > 10) {
      const { GoogleGenerativeAI } = await import('@google/generative-ai')
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

      const prompt = `Analyze this retail location for a ${brandType} business.
Location: ${location.address.street}, ${location.address.city}
Scores: Overall ${location.score}/100, Foot Traffic ${location.breakdown.foot_traffic_score}/100, Demographics ${location.breakdown.demographic_score}/100, Competition ${location.breakdown.competition_score}/100

Provide JSON with: verdict (Yes/No/Conditional), confidence (0-100), thesis (one sentence strategy), actions (3 items), risks (array), monthly_revenue_estimate (number), breakeven_months (number)`

      const result = await model.generateContent(prompt)
      const text = result.response.text()
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        return {
          ...JSON.parse(jsonMatch[0]),
          location_context: { address: location.address, brand_type: brandType },
          generated_at: new Date().toISOString(),
          ai_generated: true
        }
      }
    }
  } catch (e) {
    console.log('Gemini unavailable, using fallback')
  }

  // Fallback: Rule-based analysis
  return generateFallbackAnalysis(location, archetype)
}

function generateFallbackAnalysis(location: LocationData, archetype: any) {
  const ft = location.breakdown.foot_traffic_score
  const dm = location.breakdown.demographic_score
  const comp = location.breakdown.competition_score
  const score = location.score
  
  let verdict = 'Conditional'
  if (score >= 85 && ft >= 75 && comp >= 60) verdict = 'Yes'
  if (score < 60 || ft < 50 || comp < 40) verdict = 'No'
  
  const monthly_revenue = Math.round((location.transit?.ridership_daily || 800) * 0.02 * 5 * 30)
  
  return {
    verdict,
    confidence: Math.min(score + 15, 90),
    thesis: `${location.address.street} shows ${score >= 75 ? 'strong' : 'moderate'} viability for ${archetype.description}. ${ft >= 75 ? 'High traffic supports volume.' : 'Moderate traffic requires loyalty focus.'}`,
    actions: [
      'Conduct 3-day manual foot traffic audit to verify data',
      `Optimize hours: ${archetype.optimal_hours}`,
      comp < 60 ? 'Implement strong differentiation strategy due to competition' : 'Standard operational model acceptable'
    ],
    risks: [archetype.risks],
    monthly_revenue_estimate: monthly_revenue,
    startup_cost_estimate: archetype.suggested_capex,
    breakeven_months: Math.ceil(archetype.suggested_capex / (monthly_revenue * 0.2)),
    fallback: true,
    location_context: {
      address: location.address,
      brand_type: archetype.description
    },
    generated_at: new Date().toISOString()
  }
}

export async function batchAnalyze(
  locations: Array<{name: string, data: LocationData}>,
  brandType: BrandType = 'third-wave-coffee'
) {
  const analyses = await Promise.all(
    locations.map(loc => generatePrescriptiveReport(loc.data, brandType))
  )
  
  const ranked = locations.map((loc, i) => ({
    ...loc,
    analysis: analyses[i],
    viability_score: (analyses[i].confidence * 0.6) + ((analyses[i].monthly_revenue_estimate || 0) / 1000 * 0.4)
  })).sort((a, b) => b.viability_score - a.viability_score)
  
  return {
    recommendation: ranked[0],
    alternatives: ranked.slice(1),
    brand_type: brandType,
    market_summary: `Analyzed ${locations.length} locations for ${BRAND_ARCHETYPES[brandType].description}`,
    generated_at: new Date().toISOString()
  }
}
