import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// DELETE /api/v1/projects/[id] - Delete a project
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    if (!id) {
      return NextResponse.json({ error: 'Project ID required' }, { status: 400 })
    }

    console.log('🗑️ Deleting project:', id)
    db.deleteProject(id)
    console.log('✅ Project deleted:', id)

    return NextResponse.json({ success: true, message: 'Project deleted' })
  } catch (err: any) {
    console.error('❌ Delete error:', err)
    return NextResponse.json({ error: err.message || 'Failed to delete' }, { status: 500 })
  }
}
