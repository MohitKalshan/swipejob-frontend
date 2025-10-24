import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs'
import { supabase } from '@/lib/supabase'
import { z } from 'zod'

const companySchema = z.object({
  name: z.string().min(1),
  logo_url: z.string().url().optional(),
  details: z.object({
    industry: z.string(),
    size: z.string()
  })
})

export async function POST(request: NextRequest) {
  try {
    const { userId } = auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, logo_url, details } = companySchema.parse(body)

    // Check if user already has a company
    const { data: existingCompany } = await supabase
      .from('companies')
      .select('id')
      .eq('owner_id', userId)
      .single()

    if (existingCompany) {
      return NextResponse.json({ error: 'Company already exists' }, { status: 400 })
    }

    const { data: company, error } = await supabase
      .from('companies')
      .insert({
        name,
        logo_url,
        details,
        owner_id: userId
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating company:', error)
      return NextResponse.json({ error: 'Failed to create company' }, { status: 500 })
    }

    return NextResponse.json({ company })
  } catch (error) {
    console.error('Error in companies API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: company, error } = await supabase
      .from('companies')
      .select('*')
      .eq('owner_id', userId)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Company not found' }, { status: 404 })
      }
      console.error('Error fetching company:', error)
      return NextResponse.json({ error: 'Failed to fetch company' }, { status: 500 })
    }

    return NextResponse.json({ company })
  } catch (error) {
    console.error('Error in companies API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


