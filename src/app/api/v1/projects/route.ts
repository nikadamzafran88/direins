import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/v1/projects - List all projects
export async function GET() {
  try {
    const projects = db.getProjects()
    return NextResponse.json({ projects })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

// POST /api/v1/projects - Create new project
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const project = db.createProject({
      name: body.name || `Project ${Date.now()}`,
      industry_type: body.industry_type || 'fnb',
      location: body.location,
      score: body.score,
      address: body.address,
      coordinates: body.coordinates,
      revenue_projection: body.revenue_projection,
      status: 'active'
    })

    console.log('✅ Project created:', project.name)

    return NextResponse.json({ success: true, project })
  } catch (err: any) {
    console.error('Create error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
