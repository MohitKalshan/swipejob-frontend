'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useSWR from 'swr'
import { toast } from 'react-hot-toast'
import { useAuth } from '@clerk/nextjs'
import JobCard from './JobCard'
import { apiClient } from '@/lib/api-client'
import type { Job } from '@/lib/types'

interface SwipeDeckProps {
  userSkills: string[]
}

export default function SwipeDeck({ userSkills }: SwipeDeckProps) {
  const { getToken } = useAuth()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [swipedJobs, setSwipedJobs] = useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = useState(false)
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchJobs = async () => {
      if (userSkills.length === 0) return
      
      try {
        setLoading(true)
        const token = await getToken()
        const data = await apiClient.getJobs({ 
          skills: userSkills,
          limit: 20 
        }, token || undefined)
        setJobs(data || [])
      } catch (err: any) {
        setError(err.message || 'Failed to fetch jobs')
      } finally {
        setLoading(false)
      }
    }

    fetchJobs()
  }, [userSkills, getToken])

  const currentJob = jobs[currentIndex]

  const handleSwipe = async (direction: 'left' | 'right' | 'super') => {
    if (!currentJob || isLoading) return

    setIsLoading(true)
    setSwipedJobs(prev => new Set([...prev, currentJob.id]))

    try {
      const token = await getToken()
      await apiClient.createSwipe({
        jobId: currentJob.id,
        direction,
        reason: direction === 'left' ? 'Not interested' : undefined
      }, token || undefined)

      if (direction === 'right' || direction === 'super') {
        toast.success('Applied successfully!')
      } else {
        toast.success('Passed on this job')
      }
    } catch (error) {
      console.error('Error recording swipe:', error)
      toast.error('Failed to record swipe. Please try again.')
    } finally {
      setIsLoading(false)
      setCurrentIndex(prev => prev + 1)
    }
  }

  const handleRefresh = () => {
    setCurrentIndex(0)
    setSwipedJobs(new Set())
    setError(null)
    // Re-fetch jobs
    const fetchJobs = async () => {
      if (userSkills.length === 0) return
      
      try {
        setLoading(true)
        const token = await getToken()
        const data = await apiClient.getJobs({ 
          skills: userSkills,
          limit: 20 
        }, token || undefined)
        setJobs(data || [])
      } catch (err: any) {
        setError(err.message || 'Failed to fetch jobs')
      } finally {
        setLoading(false)
      }
    }
    fetchJobs()
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center">
        <div className="text-red-600 mb-4">
          <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 19.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to load jobs</h3>
        <p className="text-gray-600 mb-4">There was an error loading job recommendations.</p>
        <button onClick={handleRefresh} className="btn-primary">
          Try Again
        </button>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <div className="spinner mb-4"></div>
        <p className="text-gray-600">Loading job recommendations...</p>
      </div>
    )
  }

  if (jobs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center">
        <div className="text-gray-400 mb-4">
          <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No jobs found</h3>
        <p className="text-gray-600 mb-4">Try adjusting your skills or location preferences.</p>
        <button onClick={handleRefresh} className="btn-primary">
          Refresh
        </button>
      </div>
    )
  }

  if (currentIndex >= jobs.length) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center">
        <div className="text-primary-600 mb-4">
          <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">You've seen all jobs!</h3>
        <p className="text-gray-600 mb-4">Check back later for new opportunities or adjust your preferences.</p>
        <button onClick={handleRefresh} className="btn-primary">
          Refresh Jobs
        </button>
      </div>
    )
  }

  return (
    <div className="relative w-full max-w-md mx-auto h-[600px]">
      <AnimatePresence>
        {currentJob && (
          <JobCard
            key={currentJob.id}
            job={currentJob}
            onSwipe={handleSwipe}
            style={{
              zIndex: jobs.length - currentIndex
            }}
          />
        )}
      </AnimatePresence>

      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-white bg-opacity-50 flex items-center justify-center z-50">
          <div className="spinner"></div>
        </div>
      )}

      {/* Swipe instructions */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-center">
        <p className="text-sm text-gray-500 mb-2">Swipe or use buttons below</p>
        <div className="flex space-x-2 text-xs text-gray-400">
          <span>← Pass</span>
          <span>❤️ Super Like</span>
          <span>Apply →</span>
        </div>
      </div>
    </div>
  )
}


