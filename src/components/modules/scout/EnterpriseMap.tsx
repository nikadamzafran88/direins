'use client'

import { useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { 
  INDUSTRY_PRESETS, 
  DecisionWeights,
  MonteCarloResult,
  ScenarioResult,
  MarketAnalysis
} from '@/lib/decision-framework'

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || ''

interface AnalysisData {
  id: string
  lat: number
  lng: number
  industry: string
  weights: DecisionWeights
  base_score: number
  weighted_score: number
  breakdown: any
  market_analysis: MarketAnalysis
  monte_carlo: MonteCarloResult
  scenarios: ScenarioResult[]
  temporal: any
  sensitivity: any[]
  address: string
}

export default function EnterpriseScoutMap() {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<mapboxgl.Map | null>(null)
  const router = useRouter()
  
  const [step, setStep] = useState<'industry' | 'weights' | 'map' | 'analyzing' | 'results'>('industry')
  const [industry, setIndustry] = useState<keyof typeof INDUSTRY_PRESETS>('fnb')
  const [weights, setWeights] = useState<DecisionWeights>(INDUSTRY_PRESETS.fnb)
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null)
  const [loading, setLoading] = useState(false)
  const [address, setAddress] = useState('')
  const [notifications, setNotifications] = useState<string[]>([])
  const [savedLocations, setSavedLocations] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<'overview' | 'financial' | 'market' | 'temporal'>('overview')
  const [mapReady, setMapReady] = useState(false)

  useEffect(() => {
    fetch('/api/v1/projects')
      .then(r => r.json())
      .then(data => setSavedLocations(data.projects || []))
  }, [])

  // Create map instance
  useEffect(() => {
    if (step !== 'map' || !mapContainer.current || !MAPBOX_TOKEN) return

    mapboxgl.accessToken = MAPBOX_TOKEN
    
    const mapInstance = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/satellite-streets-v12',
      center: [101.6869, 3.1390],
      zoom: 13
    })

    map.current = mapInstance
    setMapReady(false)

    mapInstance.on('load', () => {
      setMapReady(true)
      // Add saved location markers after map is loaded
      savedLocations.forEach((loc: any) => {
        if (mapInstance) {
          new mapboxgl.Marker({ color: '#6b4c8f' })
            .setLngLat([loc.location?.lng || loc.lng, loc.location?.lat || loc.lat])
            .addTo(mapInstance)
        }
      })
    })

    mapInstance.addControl(new mapboxgl.NavigationControl())

    return () => {
      mapInstance.remove()
      map.current = null
      setMapReady(false)
    }
  }, [step])

  // Separate effect for click handler
  useEffect(() => {
    const mapInstance = map.current
    if (!mapInstance || !mapReady) return

    const clickHandler = (e: mapboxgl.MapMouseEvent) => {
      const { lng, lat } = e.lngLat
      
      if (!mapInstance) return
      
      setLoading(true)
      setStep('analyzing')

      // Add marker immediately
      new mapboxgl.Marker({ color: '#1a0b2e' })
        .setLngLat([lng, lat])
        .addTo(mapInstance)

      // Fetch address and analysis
      Promise.all([
        fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}&limit=1`),
        fetch(`/api/v1/locations/analyze?lat=${lat}&lng=${lng}&industry=${industry}&weights=${encodeURIComponent(JSON.stringify(weights))}`)
      ])
      .then(async ([addrRes, analysisRes]) => {
        const addrData = await addrRes.json()
        const addressText = addrData.features?.[0]?.place_name || 'Unknown location'
        setAddress(addressText)

        const result = await analysisRes.json()
        
        if (result.error) throw new Error(result.error)

        setAnalysis({
          ...result.data,
          address: addressText
        })
        setStep('results')
        addNotification(`Analysis complete: Weighted Score ${result.data.weighted_score}`)
      })
      .catch((err) => {
        console.error(err)
        setStep('map')
      })
      .finally(() => {
        setLoading(false)
      })
    }

    mapInstance.on('click', clickHandler)

    return () => {
      mapInstance.off('click', clickHandler)
    }
  }, [mapReady, industry, weights])

  const saveLocation = async (customName?: string) => {
    if (!analysis) return
    
    const name = customName || analysis.address.split(',')[0] || `${industry.toUpperCase()} Location`

    try {
      const res = await fetch('/api/v1/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          industry_type: industry,
          location: analysis,
          address: analysis.address,
          score: analysis.weighted_score,
          weights,
          monte_carlo: analysis.monte_carlo,
          scenarios: analysis.scenarios,
          status: 'active'
        })
      })

      if (res.ok) {
        const result = await res.json()
        setSavedLocations([result.project, ...savedLocations])
        addNotification(`Saved: "${name}"`)
        setStep('map')
        setAnalysis(null)
      }
    } catch (err) {
      console.error('Save failed:', err)
    }
  }

  const addNotification = (msg: string) => {
    setNotifications(prev => [...prev, msg])
    setTimeout(() => setNotifications(prev => prev.slice(1)), 3000)
  }

  const updateWeight = (factor: keyof DecisionWeights, value: number) => {
    const newWeights: DecisionWeights = { ...weights, [factor]: value / 100 }
    // Normalize to ensure sum = 1
    const sum = Object.values(newWeights).reduce((a, b) => a + b, 0)
    const normalized: DecisionWeights = {
      foot_traffic: newWeights.foot_traffic / sum,
      rent_affordability: newWeights.rent_affordability / sum,
      competition: newWeights.competition / sum,
      parking: newWeights.parking / sum,
      demographics: newWeights.demographics / sum
    }
    setWeights(normalized)
  }

  // Industry Selection
  if (step === 'industry') {
    return (
      <div className="fixed inset-0 bg-purple-900/95 z-50 flex items-center justify-center p-6">
        <div className="bg-white max-w-3xl w-full p-8 border-4 border-purple-900">
          <h2 className="text-3xl font-bold text-purple-900 uppercase mb-2">1. Select Business Type</h2>
          <p className="text-purple-600 mb-8">This determines the default scoring priorities for your decision framework.</p>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            {Object.entries(INDUSTRY_PRESETS).filter(([k]) => k !== 'custom').map(([key, preset]) => (
              <button
                key={key}
                onClick={() => {
                  setIndustry(key as keyof typeof INDUSTRY_PRESETS)
                  setWeights(preset as DecisionWeights)
                  setStep('weights')
                }}
                className="p-6 border-2 border-purple-200 hover:border-purple-900 text-left transition-all"
              >
                <h3 className="font-bold text-purple-900 uppercase text-lg">{key}</h3>
                <p className="text-xs text-purple-500 mt-2">
                  Foot Traffic: {Math.round((preset as DecisionWeights).foot_traffic * 100)}% | 
                  Rent: {Math.round((preset as DecisionWeights).rent_affordability * 100)}%
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // Weight Customization
  if (step === 'weights') {
    return (
      <div className="fixed inset-0 bg-purple-900/95 z-50 flex items-center justify-center p-6">
        <div className="bg-white max-w-2xl w-full p-8 border-4 border-purple-900">
          <h2 className="text-3xl font-bold text-purple-900 uppercase mb-2">2. Fine-Tune Priorities</h2>
          <p className="text-purple-600 mb-6">Adjust the importance of each factor for your decision.</p>
          
          <div className="space-y-6 mb-8">
            {Object.entries(weights).map(([key, value]) => (
              <div key={key}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-bold text-purple-900 uppercase">{key.replace('_', ' ')}</span>
                  <span className="text-purple-600">{Math.round(value * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={Math.round(value * 100)}
                  onChange={(e) => updateWeight(key as keyof DecisionWeights, parseInt(e.target.value))}
                  className="w-full h-2 bg-purple-200 appearance-none cursor-pointer accent-purple-900"
                />
              </div>
            ))}
          </div>

          <div className="bg-purple-50 p-4 mb-6">
            <p className="text-xs text-purple-600">
              <strong>Current Profile:</strong> You value 
              {Object.entries(weights).sort((a, b) => b[1] - a[1])[0][0].replace('_', ' ')} most. 
              This will affect the weighted scoring of all locations.
            </p>
          </div>

          <div className="flex space-x-4">
            <button onClick={() => setStep('industry')} className="flex-1 border border-purple-200 py-3 text-xs uppercase font-bold text-purple-600">
              Back
            </button>
            <button onClick={() => setStep('map')} className="flex-1 bg-purple-900 text-white py-3 text-xs uppercase font-bold">
              Start Analysis →
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex">
      {/* Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {notifications.map((note, i) => (
          <div key={i} className="bg-purple-900 text-white px-4 py-2 text-xs uppercase shadow-lg">
            {note}
          </div>
        ))}
      </div>

      {/* Map */}
      <div className="w-1/2 relative bg-gray-100">
        <div ref={mapContainer} className="absolute inset-0" />
        
        <div className="absolute top-4 left-4 bg-white border-2 border-purple-900 px-4 py-2 z-10">
          <span className="text-xs uppercase tracking-widest text-purple-900 font-bold">{industry}</span>
          <span className="ml-2 text-xs text-purple-600">({savedLocations.length} saved)</span>
        </div>

        {loading && (
          <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-20">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-purple-900 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <span className="text-purple-900 font-bold uppercase text-xs">Running Monte Carlo...</span>
            </div>
          </div>
        )}
      </div>

      {/* Sidebar */}
      <div className="w-1/2 border-l border-purple-200 bg-white overflow-y-auto flex flex-col">
        {step === 'map' && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-24 h-24 bg-purple-50 rounded-full flex items-center justify-center mb-6 text-4xl">🛰️</div>
            <h3 className="text-2xl font-bold text-purple-900 uppercase mb-2">Click to Analyze</h3>
            <p className="text-purple-600 mb-8 max-w-sm">
              Click any location on the map for enterprise-grade analysis including Monte Carlo simulation and market saturation modeling.
            </p>
            
            <button 
              onClick={() => setStep('weights')}
              className="text-xs uppercase tracking-widest text-purple-600 underline"
            >
              Adjust Decision Weights
            </button>
          </div>
        )}

        {step === 'results' && analysis && (
          <>
            {/* Header */}
            <div className="bg-purple-900 text-white p-6">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs uppercase tracking-widest text-purple-300">Weighted Score</span>
                  <div className="text-5xl font-bold">{analysis.weighted_score}<span className="text-2xl text-purple-400">/100</span></div>
                </div>
                <div className="text-right">
                  <span className="text-xs uppercase tracking-widest text-purple-300">Raw Score</span>
                  <div className="text-2xl font-bold text-purple-300">{analysis.base_score}</div>
                </div>
              </div>
              <p className="text-sm text-purple-300 mt-4 leading-relaxed">{analysis.address}</p>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-purple-200">
              {['overview', 'financial', 'market', 'temporal'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`flex-1 py-3 text-xs uppercase tracking-widest font-bold ${
                    activeTab === tab ? 'bg-purple-900 text-white' : 'text-purple-600 hover:bg-purple-50'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="p-6 flex-1 overflow-y-auto">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Score Breakdown */}
                  <div>
                    <h3 className="text-xs uppercase tracking-widest text-purple-900 font-bold mb-4">Score Components</h3>
                    {Object.entries(analysis.breakdown).map(([key, val]: [string, any]) => (
                      <div key={key} className="mb-3">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-purple-600 capitalize">{key.replace('_', ' ')}</span>
                          <span className="font-bold text-purple-900">{val}</span>
                        </div>
                        <div className="h-2 bg-purple-100">
                          <div className="h-full bg-purple-900" style={{ width: `${val}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Bankruptcy Risk */}
                  <div className={`p-4 border-l-4 ${analysis.monte_carlo.bankruptcy_probability > 20 ? 'bg-red-50 border-red-500' : 'bg-green-50 border-green-500'}`}>
                    <h4 className="font-bold text-xs uppercase mb-1">Bankruptcy Risk</h4>
                    <p className="text-2xl font-bold">{analysis.monte_carlo.bankruptcy_probability}%</p>
                    <p className="text-xs text-purple-600 mt-1">
                      {analysis.monte_carlo.bankruptcy_probability > 20 
                        ? 'High risk - consider alternative location' 
                        : 'Acceptable risk level for investment'}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'financial' && (
                <div className="space-y-6">
                  {/* Monte Carlo Results */}
                  <div className="bg-purple-50 p-4 border border-purple-200">
                    <h3 className="text-xs uppercase tracking-widest text-purple-900 font-bold mb-4">
                      Monte Carlo Simulation (10,000 runs)
                    </h3>
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-xs text-purple-600 uppercase">P10 (Worst)</div>
                        <div className="text-lg font-bold text-red-600">RM {analysis.monte_carlo.p10.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-xs text-purple-600 uppercase">P50 (Median)</div>
                        <div className="text-xl font-bold text-purple-900">RM {analysis.monte_carlo.p50.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-xs text-purple-600 uppercase">P90 (Best)</div>
                        <div className="text-lg font-bold text-green-600">RM {analysis.monte_carlo.p90.toLocaleString()}</div>
                      </div>
                    </div>
                  </div>

                  {/* Scenarios */}
                  <div>
                    <h3 className="text-xs uppercase tracking-widest text-purple-900 font-bold mb-4">Scenario Analysis</h3>
                    <div className="space-y-3">
                      {analysis.scenarios.map((scenario: ScenarioResult) => (
                        <div key={scenario.name} className={`p-4 border ${scenario.name === 'Baseline' ? 'border-purple-900 bg-purple-50' : 'border-purple-200'}`}>
                          <div className="flex justify-between items-center mb-2">
                            <span className="font-bold text-purple-900">{scenario.name}</span>
                            <span className={`text-xs font-bold ${scenario.verdict.includes('✓') ? 'text-green-600' : scenario.verdict.includes('⚠️') ? 'text-red-600' : 'text-yellow-600'}`}>
                              {scenario.verdict}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-xs">
                            <div>
                              <span className="text-purple-600 block">Monthly</span>
                              <span className="font-bold">RM {scenario.monthly_revenue.toLocaleString()}</span>
                            </div>
                            <div>
                              <span className="text-purple-600 block">Break-even</span>
                              <span className="font-bold">Month {scenario.break_even_month}</span>
                            </div>
                            <div>
                              <span className="text-purple-600 block">Year 1 Profit</span>
                              <span className="font-bold">RM {scenario.year1_profit.toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'market' && (
                <div className="space-y-6">
                  {/* Market Saturation */}
                  <div className={`p-6 border-4 ${
                    analysis.market_analysis.saturation_level === 'underserved' ? 'border-green-500 bg-green-50' :
                    analysis.market_analysis.saturation_level === 'oversaturated' ? 'border-red-500 bg-red-50' :
                    'border-yellow-500 bg-yellow-50'
                  }`}>
                    <h3 className="text-xs uppercase tracking-widest font-bold mb-2">Market Saturation</h3>
                    <p className="text-2xl font-bold capitalize mb-2">{analysis.market_analysis.saturation_level}</p>
                    <p className="text-sm">{analysis.market_analysis.recommendation}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-purple-50 p-4">
                      <span className="text-xs text-purple-600 uppercase">Addressable Market</span>
                      <p className="text-xl font-bold text-purple-900">{analysis.market_analysis.total_addressable_market.toLocaleString()}</p>
                    </div>
                    <div className="bg-purple-50 p-4">
                      <span className="text-xs text-purple-600 uppercase">Unmet Demand</span>
                      <p className="text-xl font-bold text-purple-900">{analysis.market_analysis.unmet_demand.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'temporal' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xs uppercase tracking-widest text-purple-900 font-bold mb-4">24-Hour Traffic Pattern</h3>
                    <div className="flex items-end h-32 space-x-1">
                      {analysis.temporal.hourly_heat.map((val: number, i: number) => (
                        <div key={i} className="flex-1 bg-purple-900" style={{ height: `${val}%`, opacity: i % 6 === 0 ? 1 : 0.6 }} />
                      ))}
                    </div>
                    <div className="flex justify-between text-xs text-purple-600 mt-2">
                      <span>12am</span>
                      <span>6am</span>
                      <span>12pm</span>
                      <span>6pm</span>
                      <span>12am</span>
                    </div>
                  </div>

                  <div className="bg-purple-50 p-4">
                    <h4 className="font-bold text-xs uppercase mb-2">Recommended Operating Hours</h4>
                    <p className="text-lg font-bold text-purple-900">{analysis.temporal.recommended_hours}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="p-6 border-t border-purple-200 space-y-3">
              <button 
                onClick={() => saveLocation()}
                className="w-full bg-purple-900 text-white py-3 text-xs uppercase tracking-widest font-bold hover:bg-purple-800"
              >
                Save Analysis
              </button>
              {savedLocations.length > 0 && (
                <button 
                  onClick={() => router.push('/scout/compare')}
                  className="w-full border-2 border-purple-900 text-purple-900 py-3 text-xs uppercase tracking-widest font-bold hover:bg-purple-50"
                >
                  Compare with {savedLocations.length} Saved →
                </button>
              )}
              <button 
                onClick={() => { setStep('map'); setAnalysis(null); }}
                className="w-full border border-purple-200 text-purple-600 py-2 text-xs uppercase tracking-widest"
              >
                Analyze Another Location
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
