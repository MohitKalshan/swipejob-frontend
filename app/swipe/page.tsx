'use client'

import { useUser, useAuth } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/api-client'
import SwipeDeck from '@/components/SwipeDeck'
import type { User } from '@/lib/types'

export default function SwipePage() {
  const { user, isLoaded } = useUser()
  const { getToken } = useAuth()
  const router = useRouter()
  const [userProfile, setUserProfile] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/sign-in')
      return
    }

    if (user) {
      fetchUserProfile()
    }
  }, [user, isLoaded, router])

  const fetchUserProfile = async () => {
    if (!user) return

    try {
      const token = await getToken()
      const data = await apiClient.getUserProfile(token || undefined)
      
      if (data.role !== 'seeker') {
        router.push('/dashboard')
        return
      }

      setUserProfile(data)
    } catch (error: any) {
      console.error('Error fetching user profile:', error)
      
      // If user not found, redirect to onboarding
      if (error.message.includes('404') || error.message.includes('not found')) {
        router.push('/onboard')
        return
      }
    } finally {
      setLoading(false)
    }
  }

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    )
  }

  if (!userProfile) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/dashboard')}
                className="text-gray-600 hover:text-gray-900"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <h1 className="text-xl font-bold text-gray-900">Find Your Next Job</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/matches')}
                className="text-gray-600 hover:text-gray-900"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Swipe through jobs that match your skills
          </h2>
          <p className="text-gray-600">
            Your skills: {userProfile.skills.join(', ')}
          </p>
        </div>

        <SwipeDeck userSkills={userProfile.skills} />
      </div>
    </div>
  )
}


