import type { User, Job } from './types';

/**
 * Calculate match score between user and job based on skills overlap
 * Uses Jaccard similarity: intersection / union of skills
 */
export function calculateMatchScore(user: User, job: Job): number {
  const userSkills = new Set(user.skills.map(skill => skill.toLowerCase()));
  const jobSkills = new Set(job.required_skills.map(skill => skill.toLowerCase()));
  
  const intersection = new Set([...userSkills].filter(skill => jobSkills.has(skill)));
  const union = new Set([...userSkills, ...jobSkills]);
  
  if (union.size === 0) return 0;
  
  const jaccardSimilarity = intersection.size / union.size;
  return Math.round(jaccardSimilarity * 100);
}

/**
 * Generate a personalized cover letter using AI
 * This is a stub that returns a template-based response
 */
export async function generateCoverLetter(user: User, job: Job): Promise<string> {
  // In a real implementation, this would call OpenAI API
  const userSkills = user.skills.slice(0, 3).join(', ');
  const companyName = job.company?.name || 'your company';
  
  return `Dear ${companyName} Hiring Team,

I am excited to apply for the ${job.title} position. With my experience in ${userSkills}, I believe I would be a great fit for your team.

My background in these technologies aligns perfectly with your requirements, and I'm eager to contribute to your mission.

Best regards,
${user.profile.name}`;
}

/**
 * Get personalized job recommendations based on user profile
 * This would typically use ML models in production
 */
export function getJobRecommendations(user: User, jobs: Job[]): Job[] {
  return jobs
    .map(job => ({
      ...job,
      matchScore: calculateMatchScore(user, job)
    }))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 20); // Return top 20 matches
}

/**
 * Analyze resume and extract skills (stub implementation)
 * In production, this would use NLP/AI to parse resume text
 */
export function extractSkillsFromResume(resumeText: string): string[] {
  // This is a very basic implementation
  // In production, you'd use services like AWS Textract, Google Cloud Vision, or OpenAI
  const commonSkills = [
    'javascript', 'typescript', 'react', 'vue', 'angular', 'nodejs', 'python',
    'java', 'csharp', 'php', 'ruby', 'go', 'rust', 'swift', 'kotlin',
    'html', 'css', 'sass', 'less', 'bootstrap', 'tailwind',
    'mongodb', 'postgresql', 'mysql', 'redis', 'elasticsearch',
    'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform',
    'git', 'github', 'gitlab', 'jenkins', 'ci/cd',
    'agile', 'scrum', 'kanban', 'jira', 'confluence'
  ];
  
  const foundSkills: string[] = [];
  const lowerText = resumeText.toLowerCase();
  
  commonSkills.forEach(skill => {
    if (lowerText.includes(skill)) {
      foundSkills.push(skill);
    }
  });
  
  return foundSkills;
}
