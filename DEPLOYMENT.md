# Deployment Guide - SwipeRight Jobs

## 🚀 Quick Deploy to Vercel

### 1. Prerequisites
- GitHub account
- Vercel account
- Supabase account
- Clerk account

### 2. Database Setup (Supabase)

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create new project
   - Note your project URL and anon key

2. **Run Database Migration**
   ```sql
   -- Copy and paste the contents of supabase/migrations/001_initial.sql
   -- into your Supabase SQL editor and run it
   ```

3. **Enable Row Level Security**
   - The migration includes RLS policies
   - Verify they're active in Authentication > Policies

### 3. Authentication Setup (Clerk)

1. **Create Clerk Application**
   - Go to [clerk.com](https://clerk.com)
   - Create new application
   - Configure OAuth providers (LinkedIn recommended)
   - Note your publishable and secret keys

2. **Configure Redirect URLs**
   ```
   Sign-in URL: https://your-domain.vercel.app/sign-in
   Sign-up URL: https://your-domain.vercel.app/sign-up
   After sign-in: https://your-domain.vercel.app/dashboard
   After sign-up: https://your-domain.vercel.app/onboard
   ```

### 4. Deploy to Vercel

1. **Connect Repository**
   - Push code to GitHub
   - Connect repository to Vercel
   - Import project

2. **Set Environment Variables**
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
   CLERK_SECRET_KEY=your_clerk_secret_key
   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
   NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
   NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
   NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboard
   ```

3. **Deploy**
   - Vercel will automatically build and deploy
   - Your app will be available at `https://your-project.vercel.app`

### 5. Post-Deployment Setup

1. **Update Clerk URLs**
   - Update redirect URLs with your actual domain
   - Test authentication flow

2. **Verify Database**
   - Check that seed data was inserted
   - Test user registration and job fetching

3. **Test Core Features**
   - User onboarding
   - Job swiping
   - Match creation
   - Real-time chat

## 🔧 Local Development

### Prerequisites
```bash
# Install dependencies
npm install

# Install Supabase CLI (optional)
npm install -g supabase
```

### Environment Setup
```bash
# Copy environment template
cp .env.example .env.local

# Edit with your actual values
nano .env.local
```

### Run Development Server
```bash
npm run dev
```

## 🐛 Troubleshooting

### Common Issues

1. **Authentication Errors**
   - Verify Clerk keys are correct
   - Check redirect URLs match your domain
   - Ensure middleware.ts is properly configured

2. **Database Connection Issues**
   - Verify Supabase URL and keys
   - Check RLS policies are enabled
   - Ensure migration was run successfully

3. **Real-time Features Not Working**
   - Verify Supabase realtime is enabled
   - Check network connectivity
   - Ensure proper channel subscriptions

4. **Build Errors**
   - Check TypeScript errors: `npm run lint`
   - Verify all environment variables are set
   - Ensure all dependencies are installed

### Performance Optimization

1. **Database Indexes**
   - Verify GIN indexes are created for skills
   - Monitor query performance in Supabase dashboard

2. **Image Optimization**
   - Use Next.js Image component for company logos
   - Implement proper image sizing and formats

3. **Caching**
   - SWR is configured for client-side caching
   - Consider implementing Redis for server-side caching

## 📊 Monitoring

### Analytics Setup
1. **PostHog Integration** (Optional)
   - Add PostHog key to environment variables
   - Track user interactions and conversions

2. **Error Monitoring**
   - Consider Sentry for error tracking
   - Monitor API response times

### Database Monitoring
- Use Supabase dashboard to monitor:
  - Database performance
  - Real-time connections
  - Storage usage
  - API requests

## 🔒 Security Checklist

- [ ] Row Level Security (RLS) enabled on all tables
- [ ] Environment variables secured
- [ ] API routes protected with authentication
- [ ] Input validation with Zod schemas
- [ ] CORS properly configured
- [ ] Rate limiting implemented (if needed)

## 🚀 Production Optimizations

1. **Database**
   - Enable connection pooling
   - Set up database backups
   - Monitor query performance

2. **CDN and Caching**
   - Vercel automatically handles CDN
   - Consider Redis for session storage

3. **Monitoring**
   - Set up uptime monitoring
   - Configure error alerts
   - Monitor API usage and costs

## 📱 Mobile Optimization

- PWA features are included
- Touch gestures optimized for mobile
- Responsive design for all screen sizes
- Offline functionality with service workers

## 🔄 Updates and Maintenance

1. **Regular Updates**
   - Keep dependencies updated
   - Monitor security advisories
   - Update environment variables as needed

2. **Database Maintenance**
   - Regular backups
   - Monitor storage usage
   - Optimize queries as needed

3. **Feature Updates**
   - Test in staging environment first
   - Gradual rollout for major changes
   - Monitor user feedback and metrics

---

**Need Help?** Check the README.md or open an issue on GitHub.


