import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs'
import { z } from 'zod'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

const swipeSchema = z.object({
  jobId: z.string(),
  direction: z.enum(['right', 'left', 'super']),
  reason: z.string().optional()
})

export async function POST(request: NextRequest) {
  try {
    const { getToken } = auth()
    const token = await getToken()
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { jobId, direction, reason } = swipeSchema.parse(body)

    const response = await fetch(`${API_BASE_URL}/swipes`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jobId,
        direction,
        reason
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      return NextResponse.json({ error: errorData.message || 'Failed to record swipe' }, { status: response.status })
    }

    const result = await response.json()
    return NextResponse.json({ 
      success: true, 
      message: direction === 'right' || direction === 'super' ? 'Applied successfully!' : 'Passed on job',
      data: result
    })
  } catch (error) {
    console.error('Error in swipe API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


