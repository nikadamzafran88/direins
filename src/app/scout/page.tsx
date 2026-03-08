'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function ScoutEntry() {
  const [hoverMode, setHoverMode] = useState<'pro' | 'rookie' | null>(null)
  
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-4xl w-full">
        
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-purple-900 uppercase mb-4">Location Intelligence</h1>
          <p className="text-purple-600">Choose your analysis mode</p>
        </div>

        <div className="grid grid-cols-2 gap-8">
          {/* ROOKIE MODE */}
          <div 
            className={`relative bg-white border-4 p-8 transition-all cursor-pointer group ${
              hoverMode === 'rookie' ? 'border-purple-900 scale-105 shadow-2xl' : 'border-purple-200 hover:border-purple-400'
            }`}
            onMouseEnter={() => setHoverMode('rookie')}
            onMouseLeave={() => setHoverMode(null)}
          >
            <div className="absolute -top-4 left-6 bg-purple-900 text-white px-4 py-1 text-xs uppercase tracking-widest font-bold">
              Recommended for First-Timers
            </div>
            
            <div className="text-6xl mb-6">🎓</div>
            <h2 className="text-2xl font-bold text-purple-900 uppercase mb-4">Guided Analysis</h2>
            <p className="text-purple-700 mb-6 text-sm leading-relaxed">
              "I need help. Walk me through what to look for, explain the scores, and recommend the best option for my specific business."
            </p>
            
            <ul className="space-y-3 mb-8 text-sm text-purple-600">
              <li className="flex items-start">
                <span className="text-purple-400 mr-2">✓</span>
                Step-by-step business discovery
              </li>
              <li className="flex items-start">
                <span className="text-purple-400 mr-2">✓</span>
                "Explain like I'm 5" insights
              </li>
              <li className="flex items-start">
                <span className="text-purple-400 mr-2">✓</span>
                Personalized checklist & warnings
              </li>
              <li className="flex items-start">
                <span className="text-purple-400 mr-2">✓</span>
                First-timer safety features
              </li>
            </ul>

            <Link 
              href="/scout/guided"
              className="block w-full bg-purple-900 text-white py-4 text-center text-sm uppercase tracking-widest font-bold hover:bg-purple-800"
            >
              Start Guided Mode →
            </Link>
          </div>

          {/* PRO MODE */}
          <div 
            className={`relative bg-white border-2 p-8 transition-all cursor-pointer ${
              hoverMode === 'pro' ? 'border-purple-600 scale-105 shadow-xl' : 'border-gray-200 hover:border-purple-300'
            }`}
            onMouseEnter={() => setHoverMode('pro')}
            onMouseLeave={() => setHoverMode(null)}
          >
            <div className="absolute -top-4 left-6 bg-gray-700 text-white px-4 py-1 text-xs uppercase tracking-widest font-bold">
              For Experienced Users/Consultants
            </div>
            
            <div className="text-6xl mb-6">🗺️</div>
            <h2 className="text-2xl font-bold text-gray-900 uppercase mb-4">Direct Analysis</h2>
            <p className="text-gray-600 mb-6 text-sm leading-relaxed">
              "I know what I'm doing. Give me the map and raw data. I'll interpret it myself."
            </p>
            
            <ul className="space-y-3 mb-8 text-sm text-gray-600">
              <li className="flex items-start">
                <span className="text-gray-400 mr-2">✓</span>
                Instant map access
              </li>
              <li className="flex items-start">
                <span className="text-gray-400 mr-2">✓</span>
                Raw technical data
              </li>
              <li className="flex items-start">
                <span className="text-gray-400 mr-2">✓</span>
                Advanced tools unlocked
              </li>
              <li className="flex items-start">
                <span className="text-gray-400 mr-2">✓</span>
                Client management features
              </li>
            </ul>

            <Link 
              href="/modules/scout"
              className="block w-full bg-purple-900 text-white py-4 text-center text-sm uppercase tracking-widest font-bold hover:bg-purple-800"
            >
              Enter Pro Mode →
            </Link>
          </div>
        </div>

        {/* Helper Text */}
        <div className="mt-12 text-center">
          <p className="text-xs text-purple-400 uppercase tracking-widest">
            Not sure? Start with Guided Mode — you can switch to Pro anytime
          </p>
        </div>

      </div>
    </div>
  )
}
