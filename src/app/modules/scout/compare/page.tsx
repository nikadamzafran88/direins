'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

const STRATEGIES = {
  balanced: {
    label: 'Balanced Analysis',
    description: 'Equal weight to all factors',
    weights: 'Score 40% | Traffic 30% | Demographics 20% | Access 10%',
    icon: '⚖️',
    best_for: 'General retail, first-time owners'
  },
  premium: {
    label: 'Premium/Luxury',
    description: 'Prioritize high-income demographics',
    weights: 'Demographics 50% | Score 20% | Traffic 20% | Access 10%',
    icon: '💎',
    best_for: 'Luxury brands, high-margin goods'
  },
  transit: {
    label: 'Transit/Commuter',
    description: 'Maximize foot traffic from stations',
    weights: 'Foot Traffic 50% | Score 20% | Access 20% | Demographics 10%',
    icon: '🚇',
    best_for: 'Coffee to-go, lunch spots'
  },
  budget: {
    label: 'Cost-Conscious',
    description: 'Optimize for overall viability',
    weights: 'Overall Score 50% | Traffic 20% | Access 20% | Demographics 10%',
    icon: '💰',
    best_for: 'Startups, cost-sensitive ventures'
  }
}

export default function ComparePage() {
  const [projects, setProjects] = useState<any[]>([])
  const [comparisons, setComparisons] = useState<any[]>([])
  const [selected, setSelected] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [strategy, setStrategy] = useState<keyof typeof STRATEGIES>('balanced')
  const [comparisonName, setComparisonName] = useState('')
  const [activeComparison, setActiveComparison] = useState<any>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [projectsRes, comparisonsRes] = await Promise.all([
        fetch('/api/v1/projects'),
        fetch('/api/v1/comparisons')
      ])
      
      if (!projectsRes.ok || !comparisonsRes.ok) throw new Error('API error')
      
      const projectsData = await projectsRes.json()
      const comparisonsData = await comparisonsRes.json()

      setProjects(projectsData.projects || [])
      setComparisons(comparisonsData.comparisons || [])
    } catch (err) {
      console.error('Failed to load:', err)
    } finally {
      setLoading(false)
    }
  }

  const toggleSelection = (id: string) => {
    setSelected(prev => {
      if (prev.includes(id)) return prev.filter(s => s !== id)
      if (prev.length < 3) return [...prev, id]
      return prev
    })
  }

  const saveComparison = async () => {
    if (selected.length < 2) return
    
    setSaving(true)
    try {
      const res = await fetch('/api/v1/comparisons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: comparisonName || `${STRATEGIES[strategy].label} Analysis`,
          location_ids: selected,
          strategy
        })
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Save failed')
      }
      
      const data = await res.json()
      setActiveComparison(data.comparison)
      setComparisons(prev => [data.comparison, ...prev])
      setSelected([])
      setComparisonName('')
      
      // Scroll to results
      document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' })
      
    } catch (err: any) {
      alert(`❌ ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-[1400px] mx-auto px-6 py-24 pt-32 text-center">
        <div className="inline-block p-6 border-4 border-purple-900 bg-white">
          <div className="w-8 h-8 border-4 border-purple-900 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <span className="text-purple-900 font-bold uppercase text-xs tracking-widest">
            Loading Professional Tools...
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-[1400px] mx-auto px-6 py-8 pt-24">
      {/* Header */}
      <div className="mb-8 border-b-4 border-purple-900 pb-4">
        <h1 className="text-4xl font-bold uppercase text-purple-900 tracking-tight">Location Comparison</h1>
        <p className="text-sm text-purple-600 mt-2 font-mono">
          PROFESSIONAL ANALYSIS MODULE v2.0 • Weighted Scoring • Explainable AI
        </p>
      </div>

      {/* Strategy Selection */}
      <section className="mb-8">
        <h3 className="text-xs uppercase tracking-widest text-purple-900 font-bold mb-4 flex items-center">
          <span className="w-6 h-6 bg-purple-900 text-white flex items-center justify-center mr-2 text-xs">1</span>
          Select Business Strategy
        </h3>
        <div className="grid grid-cols-4 gap-4">
          {(Object.keys(STRATEGIES) as Array<keyof typeof STRATEGIES>).map((key) => {
            const config = STRATEGIES[key]
            const isActive = strategy === key
            return (
              <button
                key={key}
                onClick={() => setStrategy(key)}
                className={`relative p-5 border-2 text-left transition-all duration-200 group ${
                  isActive
                    ? 'border-purple-900 bg-white shadow-[4px_4px_0px_0px_rgba(26,11,46,1)]'
                    : 'border-purple-200 bg-white hover:border-purple-400'
                }`}
              >
                <span className="text-3xl block mb-3 group-hover:scale-110 transition-transform">{config.icon}</span>
                <span className="font-bold text-purple-900 text-sm block mb-1">{config.label}</span>
                <span className="text-xs text-purple-600 block mb-3 leading-relaxed">{config.description}</span>
                <span className="text-[10px] text-purple-400 block font-mono bg-purple-50 p-1">
                  {config.weights}
                </span>
                {isActive && (
                  <div className="absolute top-2 right-2 w-6 h-6 bg-purple-900 text-white flex items-center justify-center text-xs font-bold">
                    ✓
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </section>

      {/* Location Selection */}
      <section className="mb-8 bg-white border-2 border-purple-200 p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xs uppercase tracking-widest text-purple-900 font-bold flex items-center">
            <span className="w-6 h-6 bg-purple-900 text-white flex items-center justify-center mr-2 text-xs">2</span>
            Select Locations ({selected.length}/3 selected)
          </h3>
          {selected.length > 0 && (
            <button 
              onClick={() => setSelected([])} 
              className="text-xs text-purple-600 hover:text-purple-900 underline font-bold"
            >
              Clear All
            </button>
          )}
        </div>

        {projects.length < 2 ? (
          <div className="text-center py-12 border-2 border-dashed border-purple-200 bg-purple-50">
            <p className="text-purple-900 font-bold mb-2">Insufficient Data</p>
            <p className="text-sm text-purple-600 mb-4">Save at least 2 locations to enable comparison</p>
            <Link href="/scout" className="inline-block bg-purple-900 text-white px-6 py-3 text-xs uppercase tracking-widest font-bold hover:bg-purple-800">
              Analyze Locations →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {projects.map((project) => {
              const isSelected = selected.includes(project.id)
              const score = project.score || project.location?.score || 0
              const breakdown = project.location?.breakdown || project.breakdown || {}

              return (
                <button
                  key={project.id}
                  onClick={() => toggleSelection(project.id)}
                  disabled={!isSelected && selected.length >= 3}
                  className={`relative p-5 border-2 text-left transition-all ${
                    isSelected
                      ? 'border-purple-900 bg-purple-50'
                      : selected.length >= 3
                      ? 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed'
                      : 'border-purple-200 bg-white hover:border-purple-400 hover:shadow-md'
                  }`}
                >
                  <div className={`absolute top-4 right-4 w-6 h-6 border-2 flex items-center justify-center transition-colors ${
                    isSelected ? 'bg-purple-900 border-purple-900' : 'border-purple-300'
                  }`}>
                    {isSelected && <span className="text-white text-xs">✓</span>}
                  </div>

                  <div className="pr-8">
                    <div className="font-bold text-purple-900 mb-2 truncate text-lg">{project.name}</div>
                    <div className="flex items-baseline gap-2 mb-3">
                      <span className="text-4xl font-bold text-purple-900">{score}</span>
                      <span className="text-xs text-purple-600 uppercase">Raw Score</span>
                    </div>
                    
                    <div className="space-y-1 text-xs font-mono text-purple-600">
                      <div className="flex justify-between">
                        <span>Traffic:</span>
                        <span>{breakdown.foot_traffic_score || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Demo:</span>
                        <span>{breakdown.demographic_score || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Comp:</span>
                        <span>{breakdown.competition_score || 'N/A'}</span>
                      </div>
                    </div>

                    <div className="text-xs text-purple-400 mt-3 pt-3 border-t border-purple-100 truncate">
                      {project.location?.address?.street || 'No address'}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}

        {/* Action Area */}
        {selected.length >= 2 && (
          <div className="mt-6 border-t-2 border-purple-200 pt-6 bg-purple-50 p-6">
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="text-xs uppercase tracking-widest text-purple-900 font-bold block mb-2">
                  Analysis Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder={`${STRATEGIES[strategy].label} - ${new Date().toLocaleDateString()}`}
                  value={comparisonName}
                  onChange={(e) => setComparisonName(e.target.value)}
                  className="w-full border-2 border-purple-200 p-3 text-sm focus:border-purple-900 outline-none bg-white"
                />
              </div>
              <button
                onClick={saveComparison}
                disabled={saving}
                className="bg-purple-900 text-white px-8 py-3 text-xs uppercase tracking-widest font-bold hover:bg-purple-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {saving ? 'Calculating...' : 'Generate Recommendation'}
              </button>
            </div>
            <p className="text-xs text-purple-600 mt-3">
              This will apply {STRATEGIES[strategy].label} weights and generate explainable AI recommendation
            </p>
          </div>
        )}
      </section>

      {/* Active Results */}
      {activeComparison && (
        <section id="results" className="mb-12 border-4 border-purple-900 bg-white shadow-[8px_8px_0px_0px_rgba(26,11,46,0.1)]">
          <div className="bg-purple-900 text-white p-6 flex justify-between items-center">
            <div>
              <h3 className="text-xl font-bold uppercase tracking-wide">Analysis Complete</h3>
              <p className="text-sm text-purple-300 mt-1">{activeComparison.name}</p>
            </div>
            <div className="text-right">
              <span className="text-xs uppercase text-purple-300 block">Strategy</span>
              <span className="font-bold">{STRATEGIES[activeComparison.strategy as keyof typeof STRATEGIES]?.label}</span>
            </div>
          </div>
          
          <div className="p-8 grid grid-cols-12 gap-8">
            {/* Winner Card */}
            <div className="col-span-4 bg-purple-50 border-2 border-purple-900 p-6">
              <span className="text-xs uppercase tracking-widest text-purple-600 font-bold block mb-3">Recommended Winner</span>
              <div className="text-3xl font-bold text-purple-900 mb-2 leading-tight">
                {activeComparison.winner_name}
              </div>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-5xl font-bold text-purple-900">{activeComparison.recommendation.weighted_score}</span>
                <span className="text-sm text-purple-600">Weighted</span>
              </div>
              
              <div className="space-y-2 pt-4 border-t border-purple-200">
                <div className="flex justify-between text-sm">
                  <span className="text-purple-600">Strategy:</span>
                  <span className="font-bold text-purple-900">{activeComparison.strategy}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-purple-600">Locations:</span>
                  <span className="font-bold text-purple-900">{activeComparison.locations.length}</span>
                </div>
              </div>
            </div>

            {/* Explanation */}
            <div className="col-span-8 space-y-6">
              <div>
                <h4 className="text-xs uppercase tracking-widest text-purple-900 font-bold mb-3">AI Reasoning</h4>
                <p className="text-lg text-purple-900 leading-relaxed border-l-4 border-purple-900 pl-4">
                  {activeComparison.recommendation.summary}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="text-xs uppercase tracking-widest text-purple-600 font-bold mb-3">Key Factors</h4>
                  <ul className="space-y-2">
                    {activeComparison.recommendation.reasoning.map((reason: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-purple-800">
                        <span className="text-purple-900 font-bold mt-0.5">→</span>
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {activeComparison.recommendation.risk_factors.length > 0 && (
                  <div className="bg-red-50 border-2 border-red-200 p-4">
                    <h4 className="text-xs uppercase tracking-widest text-red-600 font-bold mb-2">⚠️ Risk Alerts</h4>
                    {activeComparison.recommendation.risk_factors.map((risk: string, i: number) => (
                      <p key={i} className="text-sm text-red-800">{risk}</p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Comparison Table */}
          <div className="border-t-2 border-purple-200">
            <table className="w-full text-sm">
              <thead className="bg-purple-100 border-b-2 border-purple-200">
                <tr>
                  <th className="p-4 text-left text-xs uppercase tracking-widest text-purple-900">Location</th>
                  <th className="p-4 text-center text-xs uppercase tracking-widest text-purple-900">Raw Score</th>
                  <th className="p-4 text-center text-xs uppercase tracking-widest text-purple-900">Traffic</th>
                  <th className="p-4 text-center text-xs uppercase tracking-widest text-purple-900">Demo</th>
                  <th className="p-4 text-center text-xs uppercase tracking-widest text-purple-900">Comp</th>
                  <th className="p-4 text-center text-xs uppercase tracking-widest text-purple-900 bg-purple-200">Weighted</th>
                </tr>
              </thead>
              <tbody>
                {activeComparison.locations.map((loc: any) => {
                  const isWinner = loc.id === activeComparison.winner_id
                  const b = loc.breakdown || {}
                  return (
                    <tr key={loc.id} className={`border-b border-purple-100 ${isWinner ? 'bg-purple-50' : ''}`}>
                      <td className="p-4 font-bold text-purple-900">
                        {loc.name}
                        {isWinner && <span className="ml-2 text-purple-600 text-xs">★ WINNER</span>}
                      </td>
                      <td className="p-4 text-center font-mono">{loc.score}</td>
                      <td className="p-4 text-center font-mono text-purple-600">{b.foot_traffic_score || '-'}</td>
                      <td className="p-4 text-center font-mono text-purple-600">{b.demographic_score || '-'}</td>
                      <td className="p-4 text-center font-mono text-purple-600">{b.competition_score || '-'}</td>
                      <td className={`p-4 text-center font-bold text-lg ${isWinner ? 'bg-purple-200 text-purple-900' : 'text-purple-600'}`}>
                        {loc.weighted_score}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="p-6 bg-gray-50 border-t border-purple-200 flex justify-between items-center">
            <div className="text-xs text-purple-600">
              Analysis ID: <span className="font-mono">{activeComparison.id}</span> • 
              Created: {new Date(activeComparison.created_at).toLocaleString()}
            </div>
            <div className="flex gap-4">
              <button 
                onClick={() => setActiveComparison(null)}
                className="text-purple-600 text-xs uppercase tracking-widest font-bold hover:text-purple-900"
              >
                Close
              </button>
              <button className="bg-purple-900 text-white px-6 py-2 text-xs uppercase tracking-widest font-bold hover:bg-purple-800">
                Export PDF
              </button>
            </div>
          </div>
        </section>
      )}

      {/* History */}
      {comparisons.length > 0 && (
        <section>
          <h3 className="text-xs uppercase tracking-widest text-purple-900 font-bold mb-6 pb-2 border-b border-purple-200">
            Analysis History ({comparisons.length} saved)
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {comparisons.map((comp) => (
              <div 
                key={comp.id} 
                onClick={() => setActiveComparison(comp)}
                className="border-2 border-purple-200 p-5 hover:border-purple-900 hover:shadow-[4px_4px_0px_0px_rgba(26,11,46,1)] transition-all cursor-pointer bg-white group"
              >
                <div className="flex justify-between items-start mb-3">
                  <h4 className="font-bold text-purple-900 group-hover:text-purple-600 transition-colors line-clamp-1">{comp.name}</h4>
                  <span className="text-2xl font-bold text-purple-900">{comp.recommendation?.weighted_score}</span>
                </div>
                
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-purple-600">
                    <span>Winner:</span>
                    <span className="font-bold text-purple-900 truncate max-w-[120px]">{comp.winner_name}</span>
                  </div>
                  <div className="flex justify-between text-purple-600">
                    <span>Strategy:</span>
                    <span className="font-mono">{comp.strategy}</span>
                  </div>
                  <div className="flex justify-between text-purple-600">
                    <span>Locations:</span>
                    <span>{comp.locations.length}</span>
                  </div>
                </div>
                
                <div className="mt-4 pt-3 border-t border-purple-100 text-[10px] text-purple-400 uppercase tracking-wider">
                  {new Date(comp.created_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
