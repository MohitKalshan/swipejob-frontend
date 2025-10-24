'use client'

import { useUser, useAuth } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/api-client'
import { toast } from 'react-hot-toast'
import type { Job, Company, Swipe, User } from '@/lib/types'

interface SwipeWithUser extends Swipe {
  user: User
  job: Job
}

export default function EmployerDashboard() {
  const { user, isLoaded } = useUser()
  const { getToken } = useAuth()
  const router = useRouter()
  const [userProfile, setUserProfile] = useState<any>(null)
  const [company, setCompany] = useState<Company | null>(null)
  const [jobs, setJobs] = useState<Job[]>([])
  const [applicants, setApplicants] = useState<SwipeWithUser[]>([])
  const [loading, setLoading] = useState(true)
  const [showJobForm, setShowJobForm] = useState(false)
  const [newJob, setNewJob] = useState({
    title: '',
    description: '',
    required_skills: [] as string[],
    location: 'remote',
    salary_min: '',
    salary_max: '',
    apply_url: ''
  })

  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/sign-in')
      return
    }

    if (user) {
      fetchUserData()
    }
  }, [user, isLoaded, router])

  const fetchUserData = async () => {
    if (!user) return

    try {
      const token = await getToken()
      
      // Get user profile
      const userData = await apiClient.getUserProfile(token || undefined)
      
      if (!userData) {
        router.push('/onboard')
        return
      }

      if (userData.role !== 'employer') {
        router.push('/dashboard')
        return
      }

      setUserProfile(userData)

      // Get companies (employer might have multiple companies)
      const companies = await apiClient.getCompanies(token || undefined)
      const userCompany = companies.find(c => c.owner_id === user.id) || companies[0]
      
      if (!userCompany) {
        console.error('No company found for user')
        return
      }

      setCompany(userCompany)

      // Get jobs for this company
      const jobsData = await apiClient.getJobs({ company_id: userCompany.id }, token || undefined)
      setJobs(jobsData || [])

      // Get applicants
      try {
        const applicantsData = await apiClient.getApplicants(token || undefined)
        setApplicants(applicantsData || [])
      } catch (applicantsError) {
        console.log('Applicants endpoint not available yet:', applicantsError)
        setApplicants([])
      }
    } catch (error: any) {
      console.error('Error fetching user data:', error)
      
      // If user not found, redirect to onboarding
      if (error.message.includes('404') || error.message.includes('not found')) {
        router.push('/onboard')
        return
      }
    } finally {
      setLoading(false)
    }
  }

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!company) return

    try {
      const token = await getToken()
      const jobData = {
        title: newJob.title,
        company_id: company.id,
        description: newJob.description,
        required_skills: newJob.required_skills,
        location: newJob.location,
        salary_min: newJob.salary_min ? parseFloat(newJob.salary_min) : null,
        salary_max: newJob.salary_max ? parseFloat(newJob.salary_max) : null,
        apply_url: newJob.apply_url || null
      }

      await apiClient.createJob(jobData, token || undefined)

      toast.success('Job posted successfully!')
      setShowJobForm(false)
      setNewJob({
        title: '',
        description: '',
        required_skills: [],
        location: 'remote',
        salary_min: '',
        salary_max: '',
        apply_url: ''
      })
      fetchUserData() // Refresh data
    } catch (error: any) {
      console.error('Error creating job:', error)
      toast.error(`Failed to create job: ${error.message}`)
    }
  }

  const addSkill = (skill: string) => {
    if (skill && !newJob.required_skills.includes(skill)) {
      setNewJob(prev => ({
        ...prev,
        required_skills: [...prev.required_skills, skill]
      }))
    }
  }

  const removeSkill = (skill: string) => {
    setNewJob(prev => ({
      ...prev,
      required_skills: prev.required_skills.filter(s => s !== skill)
    }))
  }

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    )
  }

  if (!userProfile || !company) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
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
              <div>
                <h1 className="text-xl font-bold text-gray-900">{company.name}</h1>
                <p className="text-gray-600">Employer Dashboard</p>
              </div>
            </div>
            <button
              onClick={() => setShowJobForm(true)}
              className="btn-primary"
            >
              Post New Job
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Stats */}
          <div className="lg:col-span-1">
            <div className="card mb-6">
              <h3 className="text-lg font-semibold mb-4">Quick Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Active Jobs</span>
                  <span className="font-semibold">{jobs.filter(job => job.active).length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Applications</span>
                  <span className="font-semibold">{applicants.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Matches</span>
                  <span className="font-semibold">0</span>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Recent Applicants</h3>
              <div className="space-y-3">
                {applicants.slice(0, 5).map((applicant) => (
                  <div key={applicant.id} className="flex items-center space-x-3">
                    <img
                      src={applicant.user.profile.photo_url || '/default-avatar.png'}
                      alt={applicant.user.profile.name}
                      className="w-8 h-8 rounded-full"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {applicant.user.profile.name}
                      </p>
                      <p className="text-xs text-gray-600 truncate">
                        Applied to {applicant.job.title}
                      </p>
                    </div>
                  </div>
                ))}
                {applicants.length === 0 && (
                  <p className="text-sm text-gray-500">No applications yet</p>
                )}
              </div>
            </div>
          </div>

          {/* Jobs and Applicants */}
          <div className="lg:col-span-2">
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold">Your Jobs</h3>
                <button
                  onClick={() => setShowJobForm(true)}
                  className="btn-primary"
                >
                  Post New Job
                </button>
              </div>

              <div className="space-y-4">
                {jobs.map((job) => (
                  <div key={job.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-gray-900">{job.title}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        job.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {job.active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{job.description}</p>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {job.required_skills.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs"
                        >
                          {skill}
                        </span>
                      ))}
                      {job.required_skills.length > 4 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs">
                          +{job.required_skills.length - 4} more
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span>{job.location}</span>
                      <span>
                        {job.salary_min && job.salary_max && 
                          `$${job.salary_min.toLocaleString()} - $${job.salary_max.toLocaleString()}`
                        }
                      </span>
                    </div>
                  </div>
                ))}
                {jobs.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">No jobs posted yet</p>
                    <button
                      onClick={() => setShowJobForm(true)}
                      className="btn-primary"
                    >
                      Post Your First Job
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Job Form Modal */}
      {showJobForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold">Post New Job</h3>
                <button
                  onClick={() => setShowJobForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleCreateJob} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Title
                  </label>
                  <input
                    type="text"
                    value={newJob.title}
                    onChange={(e) => setNewJob(prev => ({ ...prev, title: e.target.value }))}
                    className="input-field"
                    placeholder="e.g., Senior React Developer"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={newJob.description}
                    onChange={(e) => setNewJob(prev => ({ ...prev, description: e.target.value }))}
                    className="input-field h-24 resize-none"
                    placeholder="Describe the role and responsibilities..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Required Skills
                  </label>
                  <div className="flex space-x-2 mb-2">
                    <input
                      type="text"
                      placeholder="Add a skill and press Enter"
                      className="input-field flex-1"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          addSkill(e.currentTarget.value.trim())
                          e.currentTarget.value = ''
                        }
                      }}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {newJob.required_skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary-100 text-primary-800"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => removeSkill(skill)}
                          className="ml-2 text-primary-600 hover:text-primary-800"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location
                    </label>
                    <input
                      type="text"
                      value={newJob.location}
                      onChange={(e) => setNewJob(prev => ({ ...prev, location: e.target.value }))}
                      className="input-field"
                      placeholder="e.g., San Francisco, CA or Remote"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Apply URL (optional)
                    </label>
                    <input
                      type="url"
                      value={newJob.apply_url}
                      onChange={(e) => setNewJob(prev => ({ ...prev, apply_url: e.target.value }))}
                      className="input-field"
                      placeholder="https://company.com/apply"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Min Salary (optional)
                    </label>
                    <input
                      type="number"
                      value={newJob.salary_min}
                      onChange={(e) => setNewJob(prev => ({ ...prev, salary_min: e.target.value }))}
                      className="input-field"
                      placeholder="80000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Max Salary (optional)
                    </label>
                    <input
                      type="number"
                      value={newJob.salary_max}
                      onChange={(e) => setNewJob(prev => ({ ...prev, salary_max: e.target.value }))}
                      className="input-field"
                      placeholder="120000"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowJobForm(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                  >
                    Post Job
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


