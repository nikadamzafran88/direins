'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

const ROOKIE_STEPS = [
  {
    id: 'concept',
    title: "What business are you opening?",
    subtitle: "This helps me calculate the right rent budget and traffic needs.",
    fields: [
      { 
        name: 'business_type', 
        type: 'card-select',
        options: [
          { id: 'cafe', label: 'Café / Coffee Shop', icon: '☕', desc: 'Need morning traffic, laptop-friendly' },
          { id: 'restaurant', label: 'Restaurant / Eatery', icon: '🍽️', desc: 'Need lunch + dinner crowds' },
          { id: 'retail', label: 'Retail / Boutique', icon: '🛍️', desc: 'Need window shopping + weekend traffic' },
          { id: 'services', label: 'Service (Salon/Clinic)', icon: '💇', desc: 'Need parking, appointment-based' },
          { id: 'gym', label: 'Gym / Fitness', icon: '💪', desc: 'Need parking, locker rooms, after-work crowd' }
        ]
      }
    ]
  },
  {
    id: 'budget',
    title: "What's your total startup budget?",
    subtitle: "Don't worry, I'll calculate what you can afford for rent.",
    fields: [
      { 
        name: 'budget_range', 
        type: 'range-select',
        options: [
          { value: '50k', label: 'Under RM 50,000', desc: 'Best for: Food kiosks, small services' },
          { value: '150k', label: 'RM 50,000 - 150,000', desc: 'Best for: Cafés, small retail' },
          { value: '300k', label: 'RM 150,000 - 300,000', desc: 'Best for: Full restaurants, boutiques' },
          { value: '500k', label: 'RM 300,000 - 500,000', desc: 'Best for: Premium locations, large spaces' },
          { value: '1m', label: 'RM 500,000+', desc: 'Best for: Flagship stores, multi-location' }
        ]
      }
    ]
  },
  {
    id: 'experience',
    title: "Is this your first business?",
    subtitle: "I'll adjust the risk warnings based on your experience.",
    fields: [
      { 
        name: 'experience', 
        type: 'card-select',
        options: [
          { id: 'first', label: 'Yes, First Time', icon: '🌱', desc: "I'll be extra cautious with recommendations" },
          { id: 'some', label: 'Some Experience', icon: '🌿', desc: 'I can handle moderate risk' },
          { id: 'experienced', label: 'Serial Entrepreneur', icon: '🌳', desc: 'Show me aggressive opportunities' }
        ]
      }
    ]
  },
  {
    id: 'concerns',
    title: "What worries you most?",
    subtitle: "I'll prioritize these in the analysis.",
    fields: [
      { 
        name: 'priorities', 
        type: 'multi-checkbox',
        options: [
          { id: 'rent', label: 'High rent killing profits' },
          { id: 'competition', label: 'Too many competitors nearby' },
          { id: 'customers', label: "Not enough people walking by" },
          { id: 'parking', label: 'Customers can\'t find parking' },
          { id: 'hidden_costs', label: 'Surprise renovation/legal costs' }
        ]
      }
    ]
  }
]

export default function GuidedMode() {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<any>({})
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const currentStep = ROOKIE_STEPS[step]

  const handleNext = async () => {
    if (step < ROOKIE_STEPS.length - 1) {
      setStep(step + 1)
    } else {
      setLoading(true)
      
      const safeRent = calculateSafeRent(answers.budget_range, answers.business_type)
      
      const params = new URLSearchParams({
        mode: 'rookie',
        type: answers.business_type,
        budget: answers.budget_range,
        experience: answers.experience,
        max_rent: safeRent.toString()
      })
      
      setTimeout(() => {
        router.push(`/scout/guided/map?${params}`)
      }, 800)
    }
  }

  const calculateSafeRent = (budget: string, type: string) => {
    const multipliers: any = {
      '50k': 2000, '150k': 5000, '300k': 8000, '500k': 12000, '1m': 20000
    }
    const conservativeFactor = answers.experience === 'first' ? 0.7 : 1
    return (multipliers[budget] || 5000) * conservativeFactor
  }

  return (
    <div className="min-h-screen bg-purple-50">
      {/* Progress Header */}
      <div className="bg-white border-b border-purple-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-6 py-4">
          <div className="flex justify-between text-xs uppercase tracking-widest text-purple-600 mb-2">
            <span>Question {step + 1} of {ROOKIE_STEPS.length}</span>
            <span>{Math.round(((step + 1) / ROOKIE_STEPS.length) * 100)}%</span>
          </div>
          <div className="h-2 bg-purple-100 rounded-full">
            <div 
              className="h-full bg-purple-900 rounded-full transition-all duration-500"
              style={{ width: `${((step + 1) / ROOKIE_STEPS.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-12">
        <div className="bg-white rounded-lg shadow-lg p-8 border border-purple-100">
          
          {/* Question */}
          <h1 className="text-2xl font-bold text-purple-900 mb-2">{currentStep.title}</h1>
          <p className="text-purple-600 mb-8">{currentStep.subtitle}</p>

          {/* Input Fields */}
          <div className="space-y-4">
            {currentStep.fields.map((field) => {
              if (field.type === 'card-select') {
                return (
                  <div key={field.name} className="grid gap-4">
                    {field.options?.map((opt: any) => (
                      <button
                        key={opt.id}
                        onClick={() => setAnswers({...answers, [field.name]: opt.id})}
                        className={`p-4 border-2 text-left rounded-lg transition-all ${
                          answers[field.name] === opt.id 
                            ? 'border-purple-900 bg-purple-50' 
                            : 'border-gray-200 hover:border-purple-300'
                        }`}
                      >
                        <div className="flex items-start">
                          <span className="text-3xl mr-4">{opt.icon}</span>
                          <div>
                            <div className="font-bold text-purple-900">{opt.label}</div>
                            <div className="text-sm text-purple-600 mt-1">{opt.desc}</div>
                          </div>
                          {answers[field.name] === opt.id && (
                            <span className="ml-auto text-purple-900 font-bold">✓</span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                )
              }
              
              if (field.type === 'range-select') {
                return (
                  <div key={field.name} className="space-y-3">
                    {field.options?.map((opt: any) => (
                      <button
                        key={opt.value}
                        onClick={() => setAnswers({...answers, [field.name]: opt.value})}
                        className={`w-full p-4 border-2 text-left rounded-lg transition-all ${
                          answers[field.name] === opt.value 
                            ? 'border-purple-900 bg-purple-50' 
                            : 'border-gray-200 hover:border-purple-300'
                        }`}
                      >
                        <div className="font-bold text-purple-900">{opt.label}</div>
                        <div className="text-sm text-purple-600 mt-1">{opt.desc}</div>
                      </button>
                    ))}
                  </div>
                )
              }

              if (field.type === 'multi-checkbox') {
                return (
                  <div key={field.name} className="space-y-3">
                    {field.options?.map((opt: any) => (
                      <label 
                        key={opt.id}
                        className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                          (answers[field.name] || []).includes(opt.id)
                            ? 'border-purple-900 bg-purple-50' 
                            : 'border-gray-200 hover:border-purple-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={(answers[field.name] || []).includes(opt.id)}
                          onChange={(e) => {
                            const current = answers[field.name] || []
                            if (e.target.checked) {
                              setAnswers({...answers, [field.name]: [...current, opt.id]})
                            } else {
                              setAnswers({...answers, [field.name]: current.filter((x: string) => x !== opt.id)})
                            }
                          }}
                          className="w-5 h-5 border-purple-300 text-purple-900 rounded focus:ring-purple-900 mr-4"
                        />
                        <span className="text-purple-900 font-medium">{opt.label}</span>
                      </label>
                    ))}
                  </div>
                )
              }
              
              return null
            })}
          </div>

          {/* Navigation */}
          <div className="mt-8 pt-6 border-t border-purple-100 flex justify-between">
            {step > 0 ? (
              <button 
                onClick={() => setStep(step - 1)}
                className="px-6 py-3 text-purple-600 text-sm font-bold hover:text-purple-900"
              >
                ← Back
              </button>
            ) : <div />}
            
            <button 
              onClick={handleNext}
              disabled={!answers[currentStep.fields[0].name] || loading}
              className="px-8 py-3 bg-purple-900 text-white rounded-lg text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-purple-800 transition-colors"
            >
              {loading ? 'Preparing your analysis...' : step === ROOKIE_STEPS.length - 1 ? 'See Recommended Locations →' : 'Next →'}
            </button>
          </div>
        </div>

        {/* Educational Tooltip */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start">
          <span className="text-2xl mr-3">💡</span>
          <div className="text-sm text-blue-800">
            <span className="font-bold">Why we ask:</span>
            {step === 0 && " Different businesses need different locations. A café needs morning office traffic; a gym needs evening accessibility and parking."}
            {step === 1 && " Rule of thumb: Rent should be 10-15% of revenue for retail, 15-20% for F&B. I'll calculate your safe maximum."}
            {step === 2 && " First-timers often underestimate costs. I'll add extra safety buffers to your financial projections."}
            {step === 3 && " Knowing your worries helps me prioritize warnings. Hate surprise costs? I'll flag hidden renovation needs early."}
          </div>
        </div>
      </div>
    </div>
  )
}
