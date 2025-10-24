import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs'
import { z } from 'zod'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

const messageSchema = z.object({
  matchId: z.string(),
  text: z.string().min(1).max(1000)
})

export async function POST(request: NextRequest) {
  try {
    const { getToken } = auth()
    const token = await getToken()
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { matchId, text } = messageSchema.parse(body)

    const response = await fetch(`${API_BASE_URL}/chats/${matchId}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: text.trim()
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      return NextResponse.json({ error: errorData.message || 'Failed to send message' }, { status: response.status })
    }

    const result = await response.json()
    return NextResponse.json({ success: true, message: result })
  } catch (error) {
    console.error('Error in chat API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


