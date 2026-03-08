import fs from 'fs'
import path from 'path'

const DB_FILE = path.join(process.cwd(), 'data', 'database.json')

// Ensure directory exists
if (!fs.existsSync(path.join(process.cwd(), 'data'))) {
  fs.mkdirSync(path.join(process.cwd(), 'data'), { recursive: true })
}

// Initialize with structure
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({
    version: '1.0',
    last_updated: new Date().toISOString(),
    locations: [], // Raw location analyses
    projects: [],  // User-named saved locations
    comparisons: [], // Saved comparison reports
    user_sessions: [] // Temporary multi-point selections
  }, null, 2))
}

export const db = {
  read: () => {
    const data = fs.readFileSync(DB_FILE, 'utf-8')
    return JSON.parse(data)
  },
  
  write: (data: any) => {
    data.last_updated = new Date().toISOString()
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2))
  },

  // Location Analysis (raw technical data)
  saveLocationAnalysis: (analysis: any) => {
    const data = db.read()
    data.locations = data.locations || []
    
    // Check for duplicates (same coordinates, within 30 days)
    const existing = data.locations.find((l: any) => 
      Math.abs(l.lat - analysis.lat) < 0.0001 && 
      Math.abs(l.lng - analysis.lng) < 0.0001 &&
      new Date(l.created_at).getTime() > Date.now() - 30 * 24 * 60 * 60 * 1000
    )
    
    if (existing) {
      return { ...existing, cached: true, id: existing.id }
    }
    
    analysis.id = `loc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    analysis.created_at = new Date().toISOString()
    analysis.expires_at = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    
    data.locations.push(analysis)
    db.write(data)
    return analysis
  },

  getLocationByCoords: (lat: number, lng: number) => {
    const data = db.read()
    return (data.locations || []).find((l: any) => 
      Math.abs(l.lat - lat) < 0.0001 && Math.abs(l.lng - lng) < 0.0001
    )
  },

  // User Projects (named saved locations)
  createProject: (projectData: any) => {
    const data = db.read()
    data.projects = data.projects || []
    
    const project = {
      id: `proj_${Date.now()}`,
      status: 'active',
      tags: [],
      ...projectData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
    
    data.projects.push(project)
    db.write(data)
    return project
  },

  getProjects: (filters?: { status?: string, tag?: string }) => {
    const data = db.read()
    let projects = data.projects || []
    
    if (filters?.status) {
      projects = projects.filter((p: any) => p.status === filters.status)
    }
    
    return projects.sort((a: any, b: any) => 
      new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    )
  },

  updateProject: (id: string, updates: any) => {
    const data = db.read()
    const idx = (data.projects || []).findIndex((p: any) => p.id === id)
    if (idx === -1) return null
    
    data.projects[idx] = { 
      ...data.projects[idx], 
      ...updates, 
      updated_at: new Date().toISOString() 
    }
    db.write(data)
    return data.projects[idx]
  },

  deleteProject: (id: string) => {
    const data = db.read()
    data.projects = data.projects.filter((p: any) => p.id !== id)
    db.write(data)
    return true
  },

  // Comparisons
  saveComparison: (comparison: any) => {
    const data = db.read()
    data.comparisons = data.comparisons || []
    
    const comp = {
      id: `comp_${Date.now()}`,
      ...comparison,
      created_at: new Date().toISOString(),
      viewed_count: 0
    }
    
    data.comparisons.push(comp)
    db.write(data)
    return comp
  },

  getComparisons: () => {
    const data = db.read()
    return (data.comparisons || []).sort((a: any, b: any) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
  },

  deleteComparison: (id: string) => {
    const data = db.read()
    data.comparisons = data.comparisons.filter((c: any) => c.id !== id)
    db.write(data)
    return true
  }
}
