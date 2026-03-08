import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// DELETE /api/v1/comparisons/[id] - Delete a comparison
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    if (!id) {
      return NextResponse.json({ error: 'Comparison ID required' }, { status: 400 })
    }

    console.log('🗑️ Deleting comparison:', id)
    db.deleteComparison(id)
    console.log('✅ Comparison deleted:', id)

    return NextResponse.json({ success: true, message: 'Comparison deleted' })
  } catch (err: any) {
    console.error('❌ Delete error:', err)
    return NextResponse.json({ error: err.message || 'Failed to delete' }, { status: 500 })
  }
}
