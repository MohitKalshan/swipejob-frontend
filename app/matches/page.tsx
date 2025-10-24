'use client'

import { useUser, useAuth } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/api-client'
import ChatWindow from '@/components/ChatWindow'
import type { Match, Job, Company } from '@/lib/types'

interface MatchWithJob extends Match {
  job: Job & {
    company: Company
  }
}

export default function MatchesPage() {
  const { user, isLoaded } = useUser()
  const { getToken } = useAuth()
  const router = useRouter()
  const [matches, setMatches] = useState<MatchWithJob[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedMatch, setSelectedMatch] = useState<MatchWithJob | null>(null)

  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/sign-in')
      return
    }

    if (user) {
      fetchMatches()
    }
  }, [user, isLoaded, router])

  const fetchMatches = async () => {
    if (!user) return

    try {
      const token = await getToken()
      const data = await apiClient.getMatches(token || undefined)
      
      setMatches(data || [])
    } catch (error: any) {
      console.error('Error fetching matches:', error)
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
              <h1 className="text-xl font-bold text-gray-900">Your Matches</h1>
            </div>
            <button
              onClick={() => router.push('/swipe')}
              className="btn-primary"
            >
              Find More Jobs
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {matches.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-gray-400 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No matches yet</h3>
            <p className="text-gray-600 mb-6">Keep swiping to find your perfect job match!</p>
            <button
              onClick={() => router.push('/swipe')}
              className="btn-primary"
            >
              Start Swiping
            </button>
          </div>
        ) : (
          <div className="grid gap-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                You have {matches.length} match{matches.length !== 1 ? 'es' : ''}!
              </h2>
              <p className="text-gray-600">Start conversations with companies that are interested in you.</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {matches.map((match) => (
                <div key={match.id} className="card hover:shadow-md transition-shadow">
                  <div className="flex items-center space-x-3 mb-4">
                    <img
                      src={match.job.company?.logo_url || '/default-company.png'}
                      alt={match.job.company?.name}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div>
                      <h3 className="font-semibold text-gray-900">{match.job.company?.name}</h3>
                      <p className="text-sm text-gray-600">{match.job.location}</p>
                    </div>
                  </div>

                  <h4 className="text-lg font-semibold text-gray-900 mb-2">{match.job.title}</h4>
                  
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {match.job.description}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {match.job.required_skills.slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs"
                      >
                        {skill}
                      </span>
                    ))}
                    {match.job.required_skills.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs">
                        +{match.job.required_skills.length - 3} more
                      </span>
                    )}
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => setSelectedMatch(match)}
                      className="flex-1 btn-primary"
                    >
                      Chat
                    </button>
                    {match.job.apply_url && (
                      <a
                        href={match.job.apply_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 btn-secondary text-center"
                      >
                        Apply
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Chat Window */}
      {selectedMatch && (
        <ChatWindow
          matchId={selectedMatch.id}
          jobTitle={selectedMatch.job.title}
          companyName={selectedMatch.job.company?.name || 'Company'}
          onClose={() => setSelectedMatch(null)}
        />
      )}
    </div>
  )
}
