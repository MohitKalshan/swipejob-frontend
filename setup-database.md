# Database Setup Instructions

## Step 1: Run the SQL Migration

1. Go to your Supabase dashboard: https://supabase.com/dashboard
2. Navigate to your project: `kauotyeobssczaqmckrr`
3. Go to the SQL Editor
4. Copy and paste the entire contents of `supabase/migrations/001_initial.sql`
5. Click "Run" to execute the migration

## Step 2: Verify the Setup

After running the migration, you should see:
- 6 tables created: users, companies, jobs, swipes, matches, chats
- Row Level Security (RLS) enabled on all tables
- Sample data inserted (5 users, 2 companies, 20 jobs)
- Proper indexes for performance

## Step 3: Test the Connection

Once the database is set up, you can start the development server:

```bash
npm run dev
```

The app should now work without the "supabaseKey is required" error.

## What the Migration Does

- **Creates Tables**: All necessary tables for the job swiping app
- **Sets up RLS**: Security policies so users can only access their own data
- **Adds Sample Data**: 5 job seekers, 2 companies, 20 job postings
- **Creates Indexes**: For fast skill-based job matching
- **Enables Realtime**: For live chat functionality

## Troubleshooting

If you still get errors:
1. Check that your `.env.local` file has the correct Supabase URL and key
2. Verify the migration ran successfully in the Supabase dashboard
3. Check the browser console for any additional error messages


