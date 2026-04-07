#!/usr/bin/env bash

# Quick Start Setup Script for Library Management GraphQL API
# This script automates the initial setup process

set -e

echo "🚀 Library Management GraphQL API - Quick Setup"
echo "================================================"
echo ""

# Check prerequisites
echo "📋 Checking prerequisites..."

if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js >= 18"
    exit 1
fi

if ! command -v pnpm &> /dev/null; then
    echo "⚠️  pnpm not found. Installing globally..."
    npm install -g pnpm
fi

if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL client not found. Please ensure PostgreSQL is installed."
    exit 1
fi

echo "✅ All prerequisites met"
echo ""

# Check if already installed
if [ -d "node_modules" ]; then
    echo "✅ Dependencies already installed"
else
    echo "📦 Installing dependencies..."
    pnpm install
    echo "✅ Dependencies installed"
fi

echo ""

# Check .env file
if [ ! -f ".env" ]; then
    echo "⚙️  Creating .env file from template..."
    cp .env.example .env
    echo "✅ .env created (please update database credentials if needed)"
else
    echo "✅ .env file already exists"
fi

echo ""

# Offer to test database connection
read -p "📊 Test database connection? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Testing connection..."
    
    # Load environment variables
    set -a
    source .env
    set +a
    
    if psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USERNAME" -d "$DB_NAME" -c "SELECT 1" &> /dev/null; then
        echo "✅ Database connection successful"
    else
        echo "⚠️  Could not connect to database"
        echo "Please ensure:"
        echo "  1. PostgreSQL is running"
        echo "  2. Database '$DB_NAME' exists"
        echo "  3. Credentials in .env are correct"
    fi
fi

echo ""

# Offer to seed database
read -p "🌱 Seed database with sample data? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Seeding database..."
    # Note: This will need node to be running
    pnpm build > /dev/null 2>&1 || true
    # Seed would go here, but requires running app first
    echo "💡 Tip: Run 'pnpm seed' after starting the application"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Ensure PostgreSQL is running"
echo "2. Update .env with your database credentials if needed"
echo "3. Run: pnpm start:dev"
echo "4. Visit: http://localhost:3000/graphql"
echo ""
echo "📚 Documentation:"
echo "  - Quick Start: See README.md"
echo "  - Setup Details: See SETUP_GUIDE.md"
echo "  - Architecture: See ARCHITECTURE.md"
echo "  - API Examples: See GRAPHQL_EXAMPLES.md"
