#!/bin/bash

echo "🚀 Setting up SwipeRight Jobs..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo "⚠️  .env.local not found. Creating from template..."
    cp .env.example .env.local 2>/dev/null || echo "Please create .env.local with your environment variables"
fi

echo "🔧 Setting up Supabase..."
if command -v supabase &> /dev/null; then
    echo "✅ Supabase CLI found"
    echo "📝 To set up your database:"
    echo "   1. Run: supabase db push"
    echo "   2. Or use the Supabase dashboard to run the migration SQL"
else
    echo "⚠️  Supabase CLI not found. Install it with: npm install -g supabase"
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update .env.local with your API keys"
echo "2. Set up your Supabase database"
echo "3. Run: npm run dev"
echo ""
echo "📚 See README.md for detailed setup instructions"


