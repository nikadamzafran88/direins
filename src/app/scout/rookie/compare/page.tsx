'use client'

import { useEffect, useState, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

function RookieComparisonContent() {
  const searchParams = useSearchParams()
  const [locations, setLocations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [winner, setWinner] = useState<any>(null)
  
  const businessType = searchParams.get('type') || 'cafe'
  const budget = searchParams.get('budget') || '150k'
  const maxRent = parseInt(searchParams.get('max_rent') || '5000')
  const experience = searchParams.get('experience') || 'first'

  useEffect(() => {
    fetch('/api/v1/projects')
      .then(r => r.json())
      .then(data => {
        const locs = data.projects || []
        setLocations(locs)
        
        // Determine winner based on rookie logic
        if (locs.length >= 2) {
          const scored = locs.map((loc: any) => {
            const l = loc.location || loc
            let score = l.score || 0
            
            // Penalty for over budget
            if (l.revenue_projection?.estimated_monthly_rent > maxRent) {
              score -= 20
            }
            
            // Bonus for rookie-friendly
            if (experience === 'first' && l.score > 75 && l.revenue_projection?.estimated_monthly_rent <= maxRent * 0.9) {
              score += 10
            }
            
            return { ...loc, adjusted_score: score }
          })
          
          scored.sort((a: any, b: any) => b.adjusted_score - a.adjusted_score)
          setWinner(scored[0])
        }
        
        setLoading(false)
      })
  }, [maxRent, experience])

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading comparison...</div>

  if (locations.length < 2) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md text-center">
          <h2 className="text-2xl font-bold text-purple-900 mb-4">Need More Locations</h2>
          <p className="text-gray-600 mb-6">Save at least 2 locations to compare them.</p>
          <Link 
            href={`/scout/guided/map?type=${businessType}&budget=${budget}&max_rent=${maxRent}&experience=${experience}`}
            className="bg-purple-900 text-white px-6 py-3 rounded font-bold uppercase tracking-wider"
          >
            Back to Map
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-4xl mx-auto">
        
        <div className="mb-8">
          <Link 
            href={`/scout/guided/map?type=${businessType}&budget=${budget}&max_rent=${maxRent}&experience=${experience}`}
            className="text-purple-600 text-sm hover:underline"
          >
            ← Back to Analysis
          </Link>
          <h1 className="text-3xl font-bold text-purple-900 mt-4">Which Location is Best for You?</h1>
          <p className="text-gray-600 mt-2">
            Based on your {businessType.replace('_', ' ')} budget of RM {maxRent.toLocaleString()}/month
          </p>
        </div>

        {/* Winner Card */}
        {winner && (
          <div className="bg-green-50 border-2 border-green-500 rounded-lg p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="bg-green-500 text-white px-3 py-1 rounded text-xs font-bold uppercase tracking-wider">
                  Recommended Choice
                </span>
                <h2 className="text-2xl font-bold text-gray-900 mt-2">{winner.name || winner.address?.split(',')[0]}</h2>
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold text-green-600">{winner.score || winner.location?.score}</div>
                <div className="text-xs text-gray-500 uppercase">Overall Score</div>
              </div>
            </div>
            
            <p className="text-gray-700 mb-4">
              {winner.location?.rookie_guidance?.one_sentence_summary || 
               'This location offers the best balance of traffic and affordability for your situation.'}
            </p>
            
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="bg-white p-3 rounded">
                <span className="text-gray-500 block">Est. Rent</span>
                <span className={`font-bold ${
                  (winner.revenue_projection?.estimated_monthly_rent || winner.location?.revenue_projection?.estimated_monthly_rent) > maxRent 
                    ? 'text-red-600' : 'text-green-700'
                }`}>
                  RM {(winner.revenue_projection?.estimated_monthly_rent || winner.location?.revenue_projection?.estimated_monthly_rent)?.toLocaleString()}
                </span>
              </div>
              <div className="bg-white p-3 rounded">
                <span className="text-gray-500 block">Est. Revenue</span>
                <span className="font-bold text-green-700">
                  RM {(winner.revenue_projection?.monthly_revenue || winner.location?.revenue_projection?.monthly_revenue)?.toLocaleString()}/mo
                </span>
              </div>
              <div className="bg-white p-3 rounded">
                <span className="text-gray-500 block">Traffic</span>
                <span className="font-bold text-gray-900">
                  {(winner.breakdown?.foot_traffic_score || winner.location?.breakdown?.foot_traffic_score) > 80 ? 'High' : 'Moderate'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Comparison Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="grid grid-cols-3 gap-4 p-6 border-b bg-gray-50">
            <div className="font-bold text-gray-500 uppercase text-xs tracking-wider">Location</div>
            <div className="font-bold text-gray-500 uppercase text-xs tracking-wider text-center">Score</div>
            <div className="font-bold text-gray-500 uppercase text-xs tracking-wider text-center">Verdict</div>
          </div>
          
          {locations.map((loc: any, idx: number) => {
            const isWinner = winner && loc.id === winner.id
            const rent = loc.revenue_projection?.estimated_monthly_rent || loc.location?.revenue_projection?.estimated_monthly_rent
            const isOverBudget = rent > maxRent
            
            return (
              <div 
                key={loc.id} 
                className={`grid grid-cols-3 gap-4 p-6 border-b items-center ${
                  isWinner ? 'bg-green-50/50' : ''
                }`}
              >
                <div>
                  <h3 className="font-bold text-gray-900">{loc.name || loc.address?.split(',')[0]}</h3>
                  <p className="text-xs text-gray-500 mt-1 truncate">{loc.address}</p>
                  {isOverBudget && (
                    <span className="inline-block mt-2 bg-red-100 text-red-700 text-xs px-2 py-1 rounded">
                      Over Budget
                    </span>
                  )}
                </div>
                
                <div className="text-center">
                  <span className={`text-2xl font-bold ${
                    (loc.score || loc.location?.score) >= 80 ? 'text-green-600' :
                    (loc.score || loc.location?.score) >= 60 ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {loc.score || loc.location?.score}
                  </span>
                </div>
                
                <div className="text-center">
                  <span className={`inline-block px-3 py-1 rounded text-xs font-bold uppercase ${
                    isWinner 
                      ? 'bg-green-500 text-white' 
                      : 'bg-gray-200 text-gray-700'
                  }`}>
                    {isWinner ? 'Pick This One' : idx === 1 ? 'Alternative' : 'Option ' + (idx + 1)}
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Why Winner */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-bold text-blue-900 mb-2">Why we recommend {winner?.name || 'this location'}:</h3>
          <ul className="space-y-2 text-sm text-blue-800">
            {(winner?.location?.rookie_guidance?.specific_advice || []).map((advice: string, idx: number) => (
              <li key={idx} className="flex items-start">
                <span className="mr-2">✓</span>
                {advice}
              </li>
            ))}
            {!winner?.location?.rookie_guidance?.specific_advice && (
              <>
                <li>• Best balance of traffic and affordability</li>
                <li>• Fits within your monthly budget</li>
                <li>• Good for {experience === 'first' ? 'first-time business owners' : 'experienced operators'}</li>
              </>
            )}
          </ul>
        </div>

        {/* Next Steps */}
        <div className="mt-8 space-y-3">
          <h3 className="font-bold text-gray-900">Your Next Steps:</h3>
          <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
            <label className="flex items-center space-x-3 cursor-pointer">
              <input type="checkbox" className="w-5 h-5 text-purple-900 rounded" />
              <span className="text-gray-700">Visit {winner?.name} at different times (morning/lunch/evening)</span>
            </label>
            <label className="flex items-center space-x-3 cursor-pointer">
              <input type="checkbox" className="w-5 h-5 text-purple-900 rounded" />
              <span className="text-gray-700">Talk to neighboring business owners</span>
            </label>
            <label className="flex items-center space-x-3 cursor-pointer">
              <input type="checkbox" className="w-5 h-5 text-purple-900 rounded" />
              <span className="text-gray-700">Get a quote for renovation costs</span>
            </label>
            <label className="flex items-center space-x-3 cursor-pointer">
              <input type="checkbox" className="w-5 h-5 text-purple-900 rounded" />
              <span className="text-gray-700">Negotiate rent with landlord</span>
            </label>
          </div>
          
          <button className="w-full bg-purple-900 text-white py-4 rounded-lg font-bold uppercase tracking-wider hover:bg-purple-800 mt-4">
            Download My Comparison Report (PDF)
          </button>
        </div>

      </div>
    </div>
  )
}

export default function RookieComparison() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="inline-block p-4 border-2 border-purple-900">
          <span className="text-purple-900 font-bold uppercase text-xs tracking-widest">
            Loading Comparison...
          </span>
        </div>
      </div>
    }>
      <RookieComparisonContent />
    </Suspense>
  )
}
