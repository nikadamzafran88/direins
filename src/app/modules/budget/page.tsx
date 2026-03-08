'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

const BUSINESS_TYPES = {
  'third-wave-coffee': {
    label: 'Third Wave Coffee',
    desc: 'Premium artisanal coffee, $6-8 price point',
    avg_ticket: 22,
    icon: '☕'
  },
  'grab-n-go': {
    label: 'Grab & Go',
    desc: 'Fast commuter coffee, $3-5 price point',
    avg_ticket: 15,
    icon: '🏃'
  },
  'community-hub': {
    label: 'Community Hub',
    desc: 'Social space with events, loyalty focus',
    avg_ticket: 18,
    icon: '🤝'
  }
}

export default function BudgetPage() {
  const [projects, setProjects] = useState<any[]>([])
  const [selectedLocation, setSelectedLocation] = useState<string>('')
  const [businessType, setBusinessType] = useState<keyof typeof BUSINESS_TYPES>('third-wave-coffee')
  const [sizeSqft, setSizeSqft] = useState(800)
  const [staffCount, setStaffCount] = useState(4)
  const [loading, setLoading] = useState(false)
  const [budget, setBudget] = useState<any>(null)
  const [savedBudgets, setSavedBudgets] = useState<any[]>([])

  useEffect(() => {
    loadProjects()
    loadSavedBudgets()
  }, [])

  const loadProjects = async () => {
    const res = await fetch('/api/v1/projects')
    const data = await res.json()
    setProjects(data.projects || [])
  }

  const loadSavedBudgets = async () => {
    const res = await fetch('/api/v1/budget')
    const data = await res.json()
    setSavedBudgets(data.budgets || [])
  }

  const generateBudget = async () => {
    if (!selectedLocation) return
    
    setLoading(true)
    try {
      const res = await fetch('/api/v1/budget', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location_id: selectedLocation,
          business_type: businessType,
          assumptions: {
            size_sqft: sizeSqft,
            staff_count: staffCount
          }
        })
      })
      
      const data = await res.json()
      if (data.success) {
        setBudget(data.budget_model)
        loadSavedBudgets()
      }
    } catch (err) {
      alert('Failed to generate budget')
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: 'MYR',
      maximumFractionDigits: 0
    }).format(amount)
  }

  return (
    <div className="max-w-[1400px] mx-auto px-6 py-8 pt-24">
      <div className="mb-8 border-b-4 border-purple-900 pb-4">
        <h1 className="text-4xl font-bold uppercase text-purple-900">Financial Modeling</h1>
        <p className="text-sm text-purple-600 mt-2 font-mono">
          CAPEX/OPEX Calculator • Break-even Analysis • ROI Projections
        </p>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Configuration Panel */}
        <div className="col-span-4 space-y-6">
          {/* Location Selector */}
          <div className="bg-white border-2 border-purple-200 p-6">
            <h3 className="text-xs uppercase tracking-widest text-purple-900 font-bold mb-4">
              1. Select Location
            </h3>
            {projects.length === 0 ? (
              <div className="text-center py-4 border-2 border-dashed border-purple-200">
                <p className="text-sm text-purple-600 mb-2">No saved locations</p>
                <Link href="/scout" className="text-purple-900 font-bold text-xs uppercase underline">
                  Analyze First →
                </Link>
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {projects.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedLocation(p.id)}
                    className={`w-full p-3 text-left border-2 transition-all ${
                      selectedLocation === p.id
                        ? 'border-purple-900 bg-purple-50'
                        : 'border-purple-100 hover:border-purple-300'
                    }`}
                  >
                    <div className="font-bold text-purple-900 text-sm">{p.name}</div>
                    <div className="text-xs text-purple-600 mt-1">
                      Score: {p.score || p.location?.score}/100
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Business Type */}
          <div className="bg-white border-2 border-purple-200 p-6">
            <h3 className="text-xs uppercase tracking-widest text-purple-900 font-bold mb-4">
              2. Business Model
            </h3>
            <div className="space-y-3">
              {(Object.keys(BUSINESS_TYPES) as Array<keyof typeof BUSINESS_TYPES>).map((key) => {
                const type = BUSINESS_TYPES[key]
                return (
                  <button
                    key={key}
                    onClick={() => setBusinessType(key)}
                    className={`w-full p-4 border-2 text-left transition-all ${
                      businessType === key
                        ? 'border-purple-900 bg-purple-50'
                        : 'border-purple-200 hover:border-purple-400'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{type.icon}</span>
                      <div>
                        <div className="font-bold text-purple-900 text-sm">{type.label}</div>
                        <div className="text-xs text-purple-600">{type.desc}</div>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Assumptions */}
          <div className="bg-white border-2 border-purple-200 p-6">
            <h3 className="text-xs uppercase tracking-widest text-purple-900 font-bold mb-4">
              3. Assumptions
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs text-purple-600 block mb-2">Space Size (sq ft)</label>
                <input
                  type="number"
                  value={sizeSqft}
                  onChange={(e) => setSizeSqft(Number(e.target.value))}
                  className="w-full border-2 border-purple-200 p-2 text-sm focus:border-purple-900 outline-none"
                />
              </div>
              
              <div>
                <label className="text-xs text-purple-600 block mb-2">Staff Count</label>
                <input
                  type="number"
                  value={staffCount}
                  onChange={(e) => setStaffCount(Number(e.target.value))}
                  className="w-full border-2 border-purple-200 p-2 text-sm focus:border-purple-900 outline-none"
                />
              </div>
            </div>
          </div>

          <button
            onClick={generateBudget}
            disabled={!selectedLocation || loading}
            className="w-full bg-purple-900 text-white py-4 text-sm uppercase tracking-widest font-bold hover:bg-purple-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Calculating...' : 'Generate Financial Model'}
          </button>
        </div>

        {/* Results Panel */}
        <div className="col-span-8">
          {budget ? (
            <div className="space-y-6">
              {/* Header Stats */}
              <div className="grid grid-cols-4 gap-4">
                <div className="bg-purple-900 text-white p-6 text-center">
                  <div className="text-xs uppercase tracking-widest opacity-70 mb-2">Total Investment</div>
                  <div className="text-2xl font-bold">{formatCurrency(budget.capex.total)}</div>
                  <div className="text-xs opacity-70 mt-1">CAPEX</div>
                </div>
                
                <div className="bg-white border-2 border-purple-900 p-6 text-center">
                  <div className="text-xs uppercase tracking-widest text-purple-600 mb-2">Break-even</div>
                  <div className="text-3xl font-bold text-purple-900">{budget.profitability.break_even_months}</div>
                  <div className="text-xs text-purple-600 mt-1">months</div>
                </div>
                
                <div className="bg-white border-2 border-purple-900 p-6 text-center">
                  <div className="text-xs uppercase tracking-widest text-purple-600 mb-2">Monthly Net</div>
                  <div className="text-2xl font-bold text-purple-900">{formatCurrency(budget.profitability.monthly_net_profit)}</div>
                </div>
                
                <div className="bg-white border-2 border-purple-900 p-6 text-center">
                  <div className="text-xs uppercase tracking-widest text-purple-600 mb-2">3-Year ROI</div>
                  <div className={`text-3xl font-bold ${budget.profitability.roi_3year_percent > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {budget.profitability.roi_3year_percent}%
                  </div>
                </div>
              </div>

              {/* Viability Badge */}
              <div className={`inline-block px-6 py-3 text-sm font-bold uppercase tracking-widest ${
                budget.viability_rating === 'EXCELLENT' ? 'bg-green-100 text-green-800 border-2 border-green-600' :
                budget.viability_rating === 'GOOD' ? 'bg-blue-100 text-blue-800 border-2 border-blue-600' :
                budget.viability_rating === 'VIABLE' ? 'bg-yellow-100 text-yellow-800 border-2 border-yellow-600' :
                'bg-red-100 text-red-800 border-2 border-red-600'
              }`}>
                Viability: {budget.viability_rating}
              </div>

              {/* Detailed Breakdown */}
              <div className="grid grid-cols-2 gap-6">
                {/* CAPEX */}
                <div className="bg-white border-2 border-purple-200">
                  <div className="bg-purple-100 p-4 border-b border-purple-200">
                    <h3 className="font-bold text-purple-900 uppercase tracking-widest text-sm">CAPEX Breakdown</h3>
                  </div>
                  <div className="p-4 space-y-2">
                    {Object.entries(budget.capex.breakdown).map(([key, value]: [string, any]) => (
                      <div key={key} className="flex justify-between text-sm py-2 border-b border-purple-50 last:border-0">
                        <span className="text-purple-600 capitalize">{key.replace(/_/g, ' ')}</span>
                        <span className="font-mono font-bold text-purple-900">{formatCurrency(value)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between pt-3 border-t-2 border-purple-200 mt-3">
                      <span className="font-bold text-purple-900 uppercase text-sm">Total CAPEX</span>
                      <span className="font-mono font-bold text-lg text-purple-900">{formatCurrency(budget.capex.total)}</span>
                    </div>
                  </div>
                </div>

                {/* OPEX */}
                <div className="bg-white border-2 border-purple-200">
                  <div className="bg-purple-100 p-4 border-b border-purple-200">
                    <h3 className="font-bold text-purple-900 uppercase tracking-widest text-sm">Monthly OPEX</h3>
                  </div>
                  <div className="p-4 space-y-2">
                    {Object.entries(budget.opex.monthly).filter(([k]) => k !== 'total').map(([key, value]: [string, any]) => (
                      <div key={key} className="flex justify-between text-sm py-2 border-b border-purple-50 last:border-0">
                        <span className="text-purple-600 capitalize">{key.replace(/_/g, ' ')}</span>
                        <span className="font-mono font-bold text-purple-900">{formatCurrency(value)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between pt-3 border-t-2 border-purple-200 mt-3">
                      <span className="font-bold text-purple-900 uppercase text-sm">Total Monthly</span>
                      <span className="font-mono font-bold text-lg text-purple-900">{formatCurrency(budget.opex.monthly.total)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Revenue & Recommendations */}
              <div className="bg-purple-50 border-2 border-purple-200 p-6">
                <h3 className="font-bold text-purple-900 uppercase tracking-widest text-sm mb-4">Revenue Assumptions</h3>
                <div className="grid grid-cols-3 gap-4 mb-6 text-sm">
                  <div>
                    <span className="text-purple-600 block text-xs uppercase">Daily Customers</span>
                    <span className="font-bold text-purple-900 text-lg">{budget.revenue.assumptions.daily_customers}</span>
                  </div>
                  <div>
                    <span className="text-purple-600 block text-xs uppercase">Avg Ticket</span>
                    <span className="font-bold text-purple-900 text-lg">MYR {budget.revenue.assumptions.avg_ticket_myr}</span>
                  </div>
                  <div>
                    <span className="text-purple-600 block text-xs uppercase">Monthly Revenue</span>
                    <span className="font-bold text-purple-900 text-lg">{formatCurrency(budget.revenue.monthly)}</span>
                  </div>
                </div>

                {budget.recommendations.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-bold text-purple-900 text-sm uppercase">Financial Recommendations</h4>
                    {budget.recommendations.map((rec: string, i: number) => (
                      <p key={i} className="text-sm text-purple-800 bg-white p-3 border-l-4 border-purple-900">{rec}</p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center border-2 border-dashed border-purple-200 bg-purple-50">
              <div className="text-center p-12">
                <div className="text-4xl mb-4">💰</div>
                <h3 className="text-lg font-bold text-purple-900 mb-2">Financial Model Ready</h3>
                <p className="text-purple-600 text-sm max-w-xs mx-auto">
                  Select a location and business type to generate CAPEX/OPEX projections and break-even analysis
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Saved Models */}
      {savedBudgets.length > 0 && (
        <div className="mt-12 border-t-2 border-purple-200 pt-8">
          <h3 className="text-xs uppercase tracking-widest text-purple-900 font-bold mb-6">
            Saved Financial Models ({savedBudgets.length})
          </h3>
          <div className="grid grid-cols-4 gap-4">
            {savedBudgets.map((b) => (
              <div key={b.id} className="border-2 border-purple-200 p-4 hover:border-purple-900 transition-colors cursor-pointer bg-white">
                <div className="font-bold text-purple-900 mb-1">{b.location_name}</div>
                <div className="text-xs text-purple-600 mb-3">{BUSINESS_TYPES[b.business_type as keyof typeof BUSINESS_TYPES]?.label}</div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-purple-600">CAPEX:</span>
                    <span className="font-mono">{formatCurrency(b.capex.total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-purple-600">Break-even:</span>
                    <span className="font-mono">{b.profitability.break_even_months} mo</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-purple-600">ROI:</span>
                    <span className={`font-mono ${b.profitability.roi_3year_percent > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {b.profitability.roi_3year_percent}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
