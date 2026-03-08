'use client'

import { useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || ''

export default function ConnectedRookieMap() {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<mapboxgl.Map | null>(null)
  const searchParams = useSearchParams()
  
  // Get wizard data from URL
  const businessType = searchParams.get('type') || 'cafe'
  const budget = searchParams.get('budget') || '150k'
  const experience = searchParams.get('experience') || 'first'
  const maxRent = parseInt(searchParams.get('max_rent') || '5000')
  
  const [analysis, setAnalysis] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [address, setAddress] = useState('')
  const [savedLocations, setSavedLocations] = useState<any[]>([])
  const [saved, setSaved] = useState(false)
  const [mapReady, setMapReady] = useState(false)

  // Load previously saved locations
  useEffect(() => {
    fetch('/api/v1/projects')
      .then(r => r.json())
      .then(data => setSavedLocations(data.projects || []))
  }, [])

  // Create map instance
  useEffect(() => {
    if (!mapContainer.current || !MAPBOX_TOKEN) return

    mapboxgl.accessToken = MAPBOX_TOKEN
    const mapInstance = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: [101.6869, 3.1390],
      zoom: 13
    })

    map.current = mapInstance
    setMapReady(false)

    mapInstance.on('load', () => {
      setMapReady(true)
      // Show previous locations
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
    }
  }, [savedLocations])

  // Click handler
  useEffect(() => {
    const mapInstance = map.current
    if (!mapInstance || !mapReady) return

    const clickHandler = async (e: mapboxgl.MapMouseEvent) => {
      const { lng, lat } = e.lngLat
      setLoading(true)
      setSaved(false)

      try {
        // Add marker
        new mapboxgl.Marker({ color: '#1a0b2e' })
          .setLngLat([lng, lat])
          .addTo(mapInstance)

        // Get address
        const geoRes = await fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}&limit=1`)
        const geoData = await geoRes.json()
        setAddress(geoData.features?.[0]?.place_name || 'Address not found')

        // Analyze with rookie context
        const res = await fetch(
          `/api/v1/locations/score?lat=${lat}&lng=${lng}&mode=rookie&industry=${businessType}&max_rent=${maxRent}&experience=${experience}`
        )
        const data = await res.json()
        setAnalysis(data.data)

      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    mapInstance.on('click', clickHandler)
    return () => { mapInstance.off('click', clickHandler) }
  }, [mapReady, businessType, maxRent, experience])

  const saveLocation = async () => {
    if (!analysis) return
    
    const res = await fetch('/api/v1/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: address.split(',')[0] || 'My Location',
        location: analysis,
        address,
        score: analysis.score,
        mode: 'rookie',
        business_type: businessType,
        budget_tier: budget,
        experience_level: experience,
        created_at: new Date().toISOString()
      })
    })
    
    const result = await res.json()
    setSavedLocations([...savedLocations, result.project])
    setSaved(true)
  }

  const getVerdictStyle = (verdict: string) => {
    switch(verdict) {
      case 'excellent': return 'bg-green-500 text-white'
      case 'good': return 'bg-yellow-400 text-gray-900'
      case 'risky': return 'bg-red-500 text-white'
      default: return 'bg-gray-200 text-gray-700'
    }
  }

  const getVerdictEmoji = (verdict: string) => {
    if (verdict === 'excellent') return '✅'
    if (verdict === 'risky') return '🛑'
    return '⚠️'
  }

  return (
    <div className="h-screen flex">
      {/* Map */}
      <div className="w-1/2 relative bg-gray-100">
        <div ref={mapContainer} className="absolute inset-0" />
        
        {loading && (
          <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-purple-900 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-purple-900 font-bold text-sm">Analyzing this location...</p>
            </div>
          </div>
        )}

        {savedLocations.length > 0 && (
          <div className="absolute top-4 left-4 bg-white border-2 border-purple-900 px-4 py-2 rounded shadow z-10">
            <p className="text-xs text-purple-600 uppercase tracking-wider">Saved</p>
            <p className="text-2xl font-bold text-purple-900">{savedLocations.length} locations</p>
          </div>
        )}
      </div>

      {/* Sidebar */}
      <div className="w-1/2 bg-white overflow-y-auto border-l border-purple-200">
        
        {/* Header with Context */}
        <div className="bg-purple-900 text-white p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs uppercase tracking-widest opacity-75">Analyzing for:</span>
            <span className="text-xs uppercase tracking-widest bg-white/20 px-2 py-1 rounded">
              {experience === 'first' ? 'First-Timer' : 'Experienced'}
            </span>
          </div>
          <h2 className="text-lg font-bold capitalize">{businessType.replace('_', ' ')} • RM {maxRent.toLocaleString()} max rent</h2>
        </div>

        {!analysis ? (
          <div className="p-8 text-center">
            <div className="text-6xl mb-4">👆</div>
            <h3 className="text-xl font-bold text-purple-900 mb-3">Tap anywhere on the map</h3>
            <p className="text-gray-600 mb-6">
              I'll check if that location works for your {businessType.replace('_', ' ')} and budget.
            </p>
            
            {savedLocations.length > 0 && (
              <div className="bg-purple-50 p-4 rounded-lg text-left">
                <p className="text-sm font-bold text-purple-900 mb-2">Your saved locations:</p>
                <div className="space-y-2">
                  {savedLocations.map((loc) => (
                    <div key={loc.id} className="flex justify-between items-center bg-white p-2 rounded border border-purple-200">
                      <span className="text-sm truncate flex-1">{loc.name}</span>
                      <span className="font-bold text-purple-900 ml-2">{loc.score || loc.location?.score}</span>
                    </div>
                  ))}
                </div>
                <Link 
                  href={`/scout/rookie/compare?type=${businessType}&budget=${budget}&experience=${experience}&max_rent=${maxRent}`}
                  className="block w-full mt-3 bg-purple-900 text-white text-center py-2 rounded text-sm font-bold uppercase tracking-wider"
                >
                  Compare All →
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="p-6 space-y-6">
            
            {/* Verdict Card */}
            <div className={`${getVerdictStyle(analysis.rookie_guidance?.verdict)} p-6 rounded-lg shadow-md`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-4xl">{getVerdictEmoji(analysis.rookie_guidance?.verdict)}</span>
                <span className="text-5xl font-bold">{analysis.score}</span>
              </div>
              <h2 className="text-2xl font-bold uppercase mb-2">
                {analysis.rookie_guidance?.verdict === 'excellent' ? 'Excellent Choice' :
                 analysis.rookie_guidance?.verdict === 'risky' ? 'Be Careful' : 'Good Potential'}
              </h2>
              <p className="opacity-90 text-sm font-medium">
                {analysis.rookie_guidance?.one_sentence_summary}
              </p>
            </div>

            {/* Budget Warning */}
            {analysis.rookie_guidance?.budget_status === 'over_budget' && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4">
                <p className="text-red-800 font-bold text-sm mb-1">🚨 Over Budget Warning</p>
                <p className="text-red-700 text-sm">
                  Rent is RM {(analysis.revenue_projection.estimated_monthly_rent - maxRent).toLocaleString()} 
                  more than your safe limit. This is risky for your first business!
                </p>
              </div>
            )}

            {/* Address */}
            <div className="bg-gray-50 p-4 rounded border border-gray-200">
              <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">📍 Location</p>
              <p className="font-medium text-gray-900">{address}</p>
            </div>

            {/* Simple Metrics */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded border border-blue-100">
                <p className="text-xs text-blue-600 uppercase mb-1">Monthly Sales Est.</p>
                <p className="text-xl font-bold text-blue-900">
                  RM {analysis.revenue_projection.monthly_revenue.toLocaleString()}
                </p>
              </div>
              <div className={`p-4 rounded border ${
                analysis.rookie_guidance?.budget_status === 'over_budget' 
                  ? 'bg-red-50 border-red-200' 
                  : 'bg-green-50 border-green-200'
              }`}>
                <p className={`text-xs uppercase mb-1 ${
                  analysis.rookie_guidance?.budget_status === 'over_budget' ? 'text-red-600' : 'text-green-600'
                }`}>Est. Rent</p>
                <p className={`text-xl font-bold ${
                  analysis.rookie_guidance?.budget_status === 'over_budget' ? 'text-red-900' : 'text-green-900'
                }`}>
                  RM {analysis.revenue_projection.estimated_monthly_rent.toLocaleString()}
                </p>
              </div>
            </div>

            {/* Specific Advice */}
            {analysis.rookie_guidance?.specific_advice?.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 p-4 rounded">
                <h3 className="font-bold text-yellow-900 mb-3 flex items-center">
                  💡 Things to Know
                </h3>
                <ul className="space-y-2">
                  {analysis.rookie_guidance.specific_advice.map((advice: string, idx: number) => (
                    <li key={idx} className="text-sm text-yellow-800 flex items-start">
                      <span className="mr-2">•</span>
                      {advice}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Checklist */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-gray-50 p-3 border-b border-gray-200">
                <h3 className="font-bold text-gray-900 text-sm">✅ Before You Decide</h3>
              </div>
              <div className="p-4 space-y-3">
                {analysis.rookie_guidance?.checklist?.map((item: any, idx: number) => (
                  <label key={idx} className="flex items-start space-x-3 cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="mt-1 w-4 h-4 text-purple-900 rounded focus:ring-purple-900"
                    />
                    <span className={`text-sm ${item.critical ? 'font-medium text-gray-900' : 'text-gray-600'}`}>
                      {item.text}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Score Breakdown */}
            <div className="space-y-3">
              <h3 className="font-bold text-gray-900 text-sm">Location Breakdown</h3>
              
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-600">Customer Traffic</span>
                  <span className="font-bold">{analysis.breakdown.foot_traffic_score}%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded">
                  <div className="h-full bg-purple-500 rounded" style={{ width: `${analysis.breakdown.foot_traffic_score}%` }} />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {analysis.breakdown.foot_traffic_score > 80 ? 'Busy area - great for visibility' :
                   analysis.breakdown.foot_traffic_score > 60 ? 'Moderate traffic' : 'Quiet - you\'ll need marketing'}
                </p>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-600">Competition Level</span>
                  <span className="font-bold">{analysis.breakdown.competition_score}%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded">
                  <div className="h-full bg-blue-500 rounded" style={{ width: `${analysis.breakdown.competition_score}%` }} />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {analysis.breakdown.competition_score < 50 ? 'Crowded - need to stand out' :
                   analysis.breakdown.competition_score < 70 ? 'Some competition' : 'Little competition - opportunity!'}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3 pt-4 border-t border-gray-200">
              {saved ? (
                <div className="bg-green-100 text-green-900 p-4 rounded text-center font-bold">
                  ✓ Saved successfully
                </div>
              ) : (
                <button 
                  onClick={saveLocation}
                  className="w-full bg-purple-900 text-white py-4 rounded-lg font-bold uppercase tracking-wider hover:bg-purple-800 transition-colors"
                >
                  Save This Location
                </button>
              )}
              
              {savedLocations.length >= 1 && (
                <Link 
                  href={`/scout/rookie/compare?type=${businessType}&budget=${budget}&max_rent=${maxRent}&experience=${experience}`}
                  className="block w-full bg-purple-100 text-purple-900 py-3 rounded-lg text-center font-bold uppercase tracking-wider hover:bg-purple-200"
                >
                  Compare with {savedLocations.length} saved →
                </Link>
              )}
              
              <button 
                onClick={() => { setAnalysis(null); setSaved(false); }}
                className="block w-full border border-gray-300 text-gray-600 py-3 rounded-lg text-sm hover:bg-gray-50"
              >
                Analyze Another Spot
              </button>
            </div>

          </div>
        )}
      </div>
    </div>
  )
}
