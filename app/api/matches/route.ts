import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export async function GET(request: NextRequest) {
  try {
    const { getToken } = auth()
    const token = await getToken()
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const response = await fetch(`${API_BASE_URL}/matches`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      const errorData = await response.json()
      return NextResponse.json({ error: errorData.message || 'Failed to fetch matches' }, { status: response.status })
    }

    const matches = await response.json()
    return NextResponse.json({ matches })
  } catch (error) {
    console.error('Error in matches API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


