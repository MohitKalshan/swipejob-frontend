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

    const { searchParams } = new URL(request.url)
    const skills = searchParams.get('skills')
    const location = searchParams.get('location')
    const limit = searchParams.get('limit')

    // Build query parameters
    const queryParams = new URLSearchParams()
    if (skills) queryParams.append('skills', skills)
    if (location) queryParams.append('location', location)
    if (limit) queryParams.append('limit', limit)

    const response = await fetch(`${API_BASE_URL}/jobs?${queryParams}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      const errorData = await response.json()
      return NextResponse.json({ error: errorData.message || 'Failed to fetch jobs' }, { status: response.status })
    }

    const jobs = await response.json()
    return NextResponse.json({ jobs })
  } catch (error) {
    console.error('Error in jobs API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


