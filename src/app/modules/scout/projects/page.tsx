'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'low-risk' | 'high-opportunity'>('all')

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/v1/projects')
      const data = await res.json()
      setProjects(data.projects || [])
    } catch (err) {
      console.error('Failed to load:', err)
    } finally {
      setLoading(false)
    }
  }

  const deleteProject = async (id: string) => {
    if (!confirm('Delete this location?')) return
    
    setDeleting(id)
    try {
      const res = await fetch(`/api/v1/projects/${id}`, { method: 'DELETE' })
      if (res.ok) setProjects(projects.filter(p => p.id !== id))
    } catch (err) {
      console.error('Delete error:', err)
    } finally {
      setDeleting(null)
    }
  }

  const filteredProjects = projects.filter(p => {
    if (filter === 'low-risk') {
      return (p.location?.monte_carlo?.bankruptcy_probability || 0) < 20
    }
    if (filter === 'high-opportunity') {
      return p.location?.market_analysis?.saturation_level === 'underserved'
    }
    return true
  })

  if (loading) {
    return (
      <div className="max-w-[1400px] mx-auto px-6 py-8 pt-24">
        <div className="text-center py-12 text-purple-600">Loading...</div>
      </div>
    )
  }

  return (
    <div className="max-w-[1400px] mx-auto px-6 py-8 pt-24">
      <div className="flex justify-between items-end mb-8 border-b border-purple-200 pb-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-purple-600 font-bold">Enterprise Scout</span>
          <h1 className="text-3xl font-bold uppercase text-purple-900 mt-2">Saved Analyses</h1>
          <p className="text-sm text-purple-600 mt-2">{projects.length} locations analyzed with Monte Carlo simulation</p>
        </div>
        <div className="flex space-x-4">
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value as any)}
            className="border border-purple-200 px-4 py-2 text-xs uppercase tracking-widest"
          >
            <option value="all">All Locations</option>
            <option value="low-risk">Low Risk (&lt;20%)</option>
            <option value="high-opportunity">High Opportunity</option>
          </select>
          <Link 
            href="/scout" 
            className="bg-purple-900 text-white px-6 py-3 text-xs uppercase tracking-widest font-bold hover:bg-purple-800"
          >
            + New Analysis
          </Link>
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="border-2 border-dashed border-purple-200 p-12 text-center">
          <p className="text-purple-600 mb-4">No saved projects</p>
          <Link href="/scout" className="text-purple-900 font-bold uppercase text-sm underline">
            Analyze first location →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-6">
          {filteredProjects.map((project) => {
            const bankruptcyRisk = project.location?.monte_carlo?.bankruptcy_probability || 0
            const saturation = project.location?.market_analysis?.saturation_level || 'unknown'
            const p50Revenue = project.location?.monte_carlo?.p50 || 0
            
            return (
              <div key={project.id} className="border border-purple-200 hover:border-purple-900 transition-colors bg-white group">
                <div className="p-6 border-b border-purple-100">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="text-xs uppercase tracking-widest text-purple-500">{project.industry_type}</span>
                      <h3 className="font-bold text-lg text-purple-900 leading-tight mt-1">{project.name}</h3>
                    </div>
                    <div className="text-right">
                      <span className="text-3xl font-bold text-purple-900">{project.score || project.location?.weighted_score}</span>
                      <span className="text-xs text-purple-500 block">weighted</span>
                    </div>
                  </div>
                  
                  <p className="text-xs text-purple-600 font-mono mb-3">
                    {project.location?.lat?.toFixed(4)}, {project.location?.lng?.toFixed(4)}
                  </p>
                  
                  {/* Risk & Opportunity Tags */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className={`text-[10px] uppercase px-2 py-1 ${
                      bankruptcyRisk < 15 ? 'bg-green-100 text-green-800' :
                      bankruptcyRisk < 25 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      Risk: {bankruptcyRisk}%
                    </span>
                    <span className={`text-[10px] uppercase px-2 py-1 ${
                      saturation === 'underserved' ? 'bg-green-100 text-green-800' :
                      saturation === 'oversaturated' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {saturation}
                    </span>
                  </div>
                  
                  <p className="text-xs text-purple-400">
                    {new Date(project.created_at).toLocaleDateString()}
                  </p>
                  
                  {p50Revenue > 0 && (
                    <div className="mt-4 pt-4 border-t border-purple-100">
                      <span className="text-xs text-purple-500">Est. Monthly Revenue (P50)</span>
                      <div className="font-bold text-purple-900 text-lg">
                        RM {p50Revenue.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-purple-400 mt-1">
                        Range: RM {project.location?.monte_carlo?.p10.toLocaleString()} - {project.location?.monte_carlo?.p90.toLocaleString()}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="p-4 bg-purple-50 flex justify-between items-center">
                  <Link 
                    href="/scout"
                    className="text-xs uppercase tracking-wider text-purple-900 font-bold hover:underline"
                  >
                    View on Map →
                  </Link>
                  <button
                    onClick={() => deleteProject(project.id)}
                    disabled={deleting === project.id}
                    className="text-xs text-red-600 hover:text-red-800 font-medium uppercase opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    {deleting === project.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
