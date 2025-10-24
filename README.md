# SwipeRight Jobs - Full-Stack MVP

A Tinder-like mobile-first job swiping app built with Next.js 14, TypeScript, Supabase (PostgreSQL), and Clerk authentication.

## 🚀 Features

### Job Seekers
- **Profile Creation**: Upload resume, add skills, set preferences
- **Job Swiping**: Swipe right to apply, left to pass, super like for priority
- **AI Matching**: Smart job recommendations based on skills overlap
- **Real-time Chat**: Chat with employers after matching
- **Match Management**: View all your matches and conversations

### Employers
- **Job Posting**: Create and manage job listings
- **Applicant Management**: View candidates who applied to your jobs
- **Real-time Chat**: Communicate with potential hires
- **Analytics**: Track application metrics and engagement

## 🛠 Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Animations**: Framer Motion for swipe gestures
- **Backend**: Supabase (PostgreSQL + Realtime)
- **Authentication**: Clerk with LinkedIn OAuth
- **Database**: PostgreSQL with Row-Level Security (RLS)
- **Deployment**: Vercel-ready
- **Notifications**: React Hot Toast
- **Data Fetching**: SWR with caching
- **Validation**: Zod schemas

## 📁 Project Structure

```
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   │   ├── jobs/          # Job fetching and matching
│   │   ├── swipe/         # Swipe actions
│   │   ├── matches/       # Match management
│   │   ├── chat/          # Real-time messaging
│   │   └── user/          # User profile management
│   ├── onboard/           # User onboarding flow
│   ├── dashboard/         # Main dashboard
│   ├── swipe/            # Job swiping interface
│   ├── matches/          # Match management
│   ├── profile/          # Profile editing
│   └── employer/         # Employer dashboard
├── components/            # Reusable UI components
│   ├── JobCard.tsx       # Individual job card with swipe
│   ├── SwipeDeck.tsx     # Stack of job cards
│   └── ChatWindow.tsx    # Real-time chat interface
├── lib/                  # Utilities and configurations
│   ├── supabase.ts       # Supabase client
│   ├── types.ts          # TypeScript definitions
│   ├── ai.ts             # AI stubs for matching
│   └── database.types.ts # Generated DB types
├── supabase/             # Database migrations
│   └── migrations/       # SQL schema and seed data
└── middleware.ts         # Clerk auth middleware
```

## 🗄 Database Schema

### Core Tables
- **users**: User profiles with skills and preferences
- **companies**: Employer company information
- **jobs**: Job postings with requirements and details
- **swipes**: User swipe actions (left/right/super)
- **matches**: Mutual matches between users and jobs
- **chats**: Real-time messaging with JSONB message storage

### Key Features
- Row-Level Security (RLS) for data protection
- GIN indexes for efficient skill matching
- Real-time subscriptions for live updates
- Optimized queries for job recommendations

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Supabase account
- Clerk account
- OpenAI API key (optional, for AI features)

### 1. Clone and Install
```bash
git clone <repository-url>
cd swiperight-jobs
npm install
```

### 2. Environment Setup
Create `.env.local` with your credentials:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboard

# Optional: AI Features
OPENAI_API_KEY=your_openai_api_key
RESEND_API_KEY=your_resend_api_key
```

### 3. Database Setup
```bash
# Install Supabase CLI
npm install -g supabase

# Initialize Supabase (if not already done)
supabase init

# Start local Supabase (optional)
supabase start

# Push schema to your Supabase project
supabase db push
```

### 4. Run Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` to see the app.

## 🎯 Key Features Implementation

### Swipe Mechanics
- **Framer Motion**: Smooth drag animations with physics
- **Gesture Recognition**: Threshold-based swipe detection
- **Visual Feedback**: Color-coded swipe directions
- **Accessibility**: Keyboard navigation and ARIA labels

### AI Matching Algorithm
```typescript
// Jaccard similarity for skill matching
const calculateMatchScore = (user: User, job: Job): number => {
  const userSkills = new Set(user.skills.map(s => s.toLowerCase()))
  const jobSkills = new Set(job.required_skills.map(s => s.toLowerCase()))
  const intersection = new Set([...userSkills].filter(s => jobSkills.has(s)))
  const union = new Set([...userSkills, ...jobSkills])
  return Math.round((intersection.size / union.size) * 100)
}
```

### Real-time Chat
- **Supabase Realtime**: Live message updates
- **JSONB Storage**: Efficient message history
- **Typing Indicators**: Real-time user presence
- **Message Threading**: Organized conversation flow

### Security & Performance
- **Row-Level Security**: Database-level access control
- **Input Validation**: Zod schema validation
- **Rate Limiting**: API request throttling
- **Caching**: SWR for optimal data fetching
- **Error Boundaries**: Graceful error handling

## 🚀 Deployment

### Vercel Deployment
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main

### Environment Variables for Production
```env
NEXT_PUBLIC_SUPABASE_URL=your_production_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_production_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_production_service_role_key
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_production_clerk_key
CLERK_SECRET_KEY=your_production_clerk_secret
```

## 📱 Mobile-First Design

- **Responsive Layout**: Optimized for mobile devices
- **Touch Gestures**: Native-like swipe interactions
- **Progressive Web App**: Installable on mobile devices
- **Offline Support**: Basic offline functionality with localStorage

## 🔧 Development

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:push      # Push database changes
npm run db:reset     # Reset database
```

### Code Quality
- **TypeScript**: Full type safety
- **ESLint**: Code linting and formatting
- **Prettier**: Code formatting
- **Husky**: Git hooks for quality checks

## 🎨 UI/UX Features

- **Modern Design**: Clean, professional interface
- **Smooth Animations**: Framer Motion for interactions
- **Color Psychology**: Green for apply, red for pass
- **Loading States**: Skeleton screens and spinners
- **Error Handling**: User-friendly error messages
- **Accessibility**: WCAG compliant components

## 🔮 Future Enhancements

- **Video Interviews**: Integrated video calling
- **Advanced AI**: GPT-powered cover letters
- **Analytics Dashboard**: Detailed insights for employers
- **Mobile App**: React Native version
- **Enterprise Features**: Team management and bulk operations
- **Integration APIs**: LinkedIn, Indeed, Glassdoor sync

## 📄 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For questions or support, please open an issue on GitHub or contact the development team.

---

**Built with ❤️ for the future of job searching**


