export interface User {
  id: string;
  email: string;
  role: 'seeker' | 'employer';
  profile: {
    name: string;
    photo_url?: string;
    location: string;
    bio?: string;
  };
  skills: string[];
  created_at: string;
}

export interface Company {
  id: string;
  name: string;
  logo_url?: string;
  details: {
    industry: string;
    size: string;
  };
  owner_id: string;
}

export interface Job {
  id: string;
  title: string;
  company_id: string;
  company?: Company;
  description: string;
  required_skills: string[];
  location: string;
  salary_min?: number;
  salary_max?: number;
  apply_url?: string;
  posted_at: string;
  active: boolean;
  matchScore?: number;
}

export interface Swipe {
  id: string;
  user_id: string;
  job_id: string;
  direction: 'right' | 'left' | 'super';
  reason?: string;
  created_at: string;
}

export interface Match {
  id: string;
  user_id: string;
  job_id: string;
  job?: Job;
  matched_at: string;
  viewed: boolean;
}

export interface Chat {
  id: string;
  match_id: string;
  messages: Message[];
  last_message_at: string;
}

export interface Message {
  sender_id: string;
  text: string;
  timestamp: string;
}

export interface SwipeRequest {
  jobId: string;
  direction: 'right' | 'left' | 'super';
  reason?: string;
}

export interface JobFilters {
  skills?: string[];
  location?: string;
  limit?: number;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}
