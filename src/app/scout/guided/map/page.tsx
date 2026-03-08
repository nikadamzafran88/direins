'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import ConnectedRookieMap from '@/components/modules/scout/RookieMap'
import Link from 'next/link'

function GuidedMapContent() {
  const searchParams = useSearchParams()
  
  const businessType = searchParams.get('type') || 'cafe'
  const budget = searchParams.get('budget') || '150k'
  const experience = searchParams.get('experience') || 'first'
  const maxRent = parseInt(searchParams.get('max_rent') || '5000')

  const businessLabels: Record<string, string> = {
    cafe: 'Café / Coffee Shop',
    restaurant: 'Restaurant / Eatery',
    retail: 'Retail / Boutique',
    services: 'Service Business',
    gym: 'Gym / Fitness'
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="bg-purple-900 text-white px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold uppercase">Guided Location Analysis</h1>
          <p className="text-sm text-purple-300">
            {businessLabels[businessType]} | Budget: RM {budget} | Max Rent: RM {maxRent.toLocaleString()}/mo
          </p>
        </div>
        <Link 
          href="/scout"
          className="text-xs uppercase tracking-widest text-purple-300 hover:text-white"
        >
          ← Change Mode
        </Link>
      </div>

      {/* Map Component */}
      <div className="flex-1">
        <ConnectedRookieMap />
      </div>
    </div>
  )
}

export default function GuidedMapPage() {
  return (
    <Suspense fallback={
      <div className="h-screen flex items-center justify-center bg-purple-50">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-purple-900 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <span className="text-purple-900 font-bold uppercase text-xs">Loading Map...</span>
        </div>
      </div>
    }>
      <GuidedMapContent />
    </Suspense>
  )
}
