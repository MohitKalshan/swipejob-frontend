'use client'

import { motion } from 'framer-motion'
import type { Job } from '@/lib/types'

interface JobCardProps {
  job: Job
  onSwipe: (direction: 'left' | 'right' | 'super') => void
  style?: React.CSSProperties
}

export default function JobCard({ job, onSwipe, style }: JobCardProps) {
  const handleSwipe = (direction: 'left' | 'right' | 'super') => {
    onSwipe(direction)
  }

  return (
    <motion.div
      className="absolute inset-0 bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden cursor-grab active:cursor-grabbing"
      style={style}
      drag
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.2}
      onDragEnd={(_, info) => {
        const threshold = 100
        if (info.offset.x > threshold) {
          handleSwipe('right')
        } else if (info.offset.x < -threshold) {
          handleSwipe('left')
        }
      }}
      whileDrag={{ scale: 1.05 }}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ 
        x: (direction) => direction === 'right' ? 1000 : -1000,
        rotate: (direction) => direction === 'right' ? 30 : -30,
        opacity: 0,
        scale: 0.8
      }}
      transition={{ duration: 0.3 }}
    >
      {/* Header with company logo and match score */}
      <div className="relative p-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <img
              src={job.company?.logo_url || '/default-company.png'}
              alt={job.company?.name}
              className="w-12 h-12 rounded-lg object-cover"
            />
            <div>
              <h3 className="font-semibold text-gray-900">{job.company?.name}</h3>
              <p className="text-sm text-gray-600">{job.location}</p>
            </div>
          </div>
          {job.matchScore && (
            <div className="bg-primary-100 text-primary-800 px-3 py-1 rounded-full text-sm font-medium">
              {job.matchScore}% match
            </div>
          )}
        </div>

        {/* Job title */}
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{job.title}</h2>
        
        {/* Salary range */}
        {(job.salary_min || job.salary_max) && (
          <div className="text-lg font-semibold text-primary-600 mb-4">
            ${job.salary_min?.toLocaleString()} - ${job.salary_max?.toLocaleString()}
          </div>
        )}
      </div>

      {/* Job description */}
      <div className="px-6 pb-4">
        <p className="text-gray-700 text-sm leading-relaxed line-clamp-4">
          {job.description}
        </p>
      </div>

      {/* Required skills */}
      <div className="px-6 pb-4">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Required Skills:</h4>
        <div className="flex flex-wrap gap-2">
          {job.required_skills.slice(0, 6).map((skill) => (
            <span
              key={skill}
              className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs"
            >
              {skill}
            </span>
          ))}
          {job.required_skills.length > 6 && (
            <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs">
              +{job.required_skills.length - 6} more
            </span>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-white to-transparent">
        <div className="flex justify-center space-x-4">
          <button
            onClick={() => handleSwipe('left')}
            className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center hover:bg-red-200 transition-colors"
            aria-label="Pass on this job"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          
          <button
            onClick={() => handleSwipe('super')}
            className="w-12 h-12 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center hover:bg-primary-200 transition-colors"
            aria-label="Super like this job"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
          </button>
          
          <button
            onClick={() => handleSwipe('right')}
            className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center hover:bg-green-200 transition-colors"
            aria-label="Apply to this job"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>
      </div>
    </motion.div>
  )
}


