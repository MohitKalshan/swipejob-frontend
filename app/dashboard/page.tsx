'use client'

import { useUser, useAuth } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/api-client'
import type { User } from '@/lib/types'
import Link from 'next/link'

export default function DashboardPage() {
  const { user, isLoaded } = useUser()
  const { getToken } = useAuth()
  const router = useRouter()
  const [userProfile, setUserProfile] = useState<User | null>(null)
  const [userStats, setUserStats] = useState<any>(null)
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
      const profile = await apiClient.getUserProfile(token || undefined)
      
      setUserProfile(profile)
      
      // Try to fetch user stats if available
      try {
        const stats = await apiClient.getUserStats(token || undefined)
        setUserStats(stats)
      } catch (statsError) {
        console.log('Stats endpoint not available yet:', statsError)
      }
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
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <img
                src={userProfile.profile.photo_url || '/default-avatar.png'}
                alt="Profile"
                className="w-12 h-12 rounded-full"
              />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Welcome back, {userProfile.profile.name}!
                </h1>
                <p className="text-gray-600">
                  {userProfile.role === 'seeker' ? 'Ready to find your next job?' : 'Manage your job postings'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/profile"
                className="text-gray-600 hover:text-gray-900"
              >
                Profile
              </Link>
              <button
                onClick={() => router.push('/api/auth/logout')}
                className="text-gray-600 hover:text-gray-900"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {userProfile.role === 'seeker' ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Quick Actions</h2>
              </div>
              <div className="space-y-3">
                <Link
                  href="/swipe"
                  className="block w-full btn-primary text-center"
                >
                  Start Swiping Jobs
                </Link>
                <Link
                  href="/matches"
                  className="block w-full btn-secondary text-center"
                >
                  View Matches
                </Link>
              </div>
            </div>

            <div className="card">
              <h2 className="text-lg font-semibold mb-4">Your Skills</h2>
              <div className="flex flex-wrap gap-2">
                {userProfile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="card">
              <h2 className="text-lg font-semibold mb-4">Profile Info</h2>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-medium">Location:</span> {userProfile.profile.location}
                </div>
                <div>
                  <span className="font-medium">Bio:</span> {userProfile.profile.bio}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Employer Actions</h2>
              </div>
              <div className="space-y-3">
                <Link
                  href="/employer/dashboard"
                  className="block w-full btn-primary text-center"
                >
                  Manage Jobs
                </Link>
                <Link
                  href="/employer/applicants"
                  className="block w-full btn-secondary text-center"
                >
                  View Applicants
                </Link>
              </div>
            </div>

            <div className="card">
              <h2 className="text-lg font-semibold mb-4">Company Info</h2>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-medium">Role:</span> Employer
                </div>
                <div>
                  <span className="font-medium">Location:</span> {userProfile.profile.location}
                </div>
              </div>
            </div>

            <div className="card">
              <h2 className="text-lg font-semibold mb-4">Quick Stats</h2>
              <div className="space-y-2 text-sm">
                <div>Jobs Posted: {userStats?.jobsPosted || 0}</div>
                <div>Active Applications: {userStats?.applications || 0}</div>
                <div>Matches: {userStats?.matches || 0}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
