import EnterpriseScoutMap from '@/components/modules/scout/EnterpriseMap'
import Link from 'next/link'

export default function ScoutPage() {
  return (
    <main className="h-screen pt-16 relative">
      {/* Back to Entry */}
      <div className="absolute top-20 left-4 z-50">
        <Link 
          href="/scout" 
          className="bg-white border border-purple-200 px-4 py-2 text-xs uppercase tracking-widest font-bold text-purple-900 shadow hover:bg-purple-50"
        >
          ← Switch Mode
        </Link>
      </div>
      <EnterpriseScoutMap />
    </main>
  )
}
