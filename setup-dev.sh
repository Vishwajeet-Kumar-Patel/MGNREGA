#!/bin/bash

# Development Setup Script for MGNREGA Dashboard
# Run this script to set up your local development environment

set -e

echo "🚀 Setting up MGNREGA Dashboard development environment..."

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

print_status() {
    echo -e "${GREEN}✓${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

# Check Node.js
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+ from https://nodejs.org/"
    exit 1
else
    print_status "Node.js found: $(node --version)"
fi

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
    print_warning "PostgreSQL not found. Please install PostgreSQL 14+"
else
    print_status "PostgreSQL found"
fi

# Check Redis
if ! command -v redis-cli &> /dev/null; then
    print_warning "Redis not found. Please install Redis 6+"
else
    print_status "Redis found"
fi

# Setup backend
print_status "Setting up backend..."
cd backend

if [ ! -f ".env" ]; then
    cp .env.example .env
    print_status "Created backend/.env file"
    print_warning "Please update backend/.env with your configuration"
else
    print_status "Backend .env file already exists"
fi

print_status "Installing backend dependencies..."
npm install

print_status "Running database migrations..."
npm run migrate || print_warning "Migration failed. Make sure PostgreSQL is running and credentials are correct."

print_status "Seeding database..."
npm run seed || print_warning "Seeding failed. Check your database connection."

# Setup frontend
cd ../frontend
print_status "Setting up frontend..."

if [ ! -f ".env.local" ]; then
    cp .env.local.example .env.local
    print_status "Created frontend/.env.local file"
else
    print_status "Frontend .env.local file already exists"
fi

print_status "Installing frontend dependencies..."
npm install

cd ..

print_status "Development environment setup complete! 🎉"
echo ""
echo "To start the application:"
echo ""
echo "Terminal 1 (Backend):"
echo "  cd backend && npm run dev"
echo ""
echo "Terminal 2 (Frontend):"
echo "  cd frontend && npm run dev"
echo ""
echo "Then open http://localhost:3000 in your browser"
