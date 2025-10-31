#!/bin/bash

# MGNREGA Dashboard Deployment Script
# This script automates the deployment process on a VPS

set -e

echo "🚀 Starting MGNREGA Dashboard Deployment..."

# Configuration
PROJECT_DIR="/var/www/mgnrega-dashboard"
REPO_URL="your-git-repo-url"
BRANCH="main"

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✓${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

# Check if running as root
if [ "$EUID" -eq 0 ]; then 
    print_error "Please do not run as root"
    exit 1
fi

# Update system packages
print_status "Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
if ! command -v node &> /dev/null; then
    print_status "Installing Node.js 18..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt install -y nodejs
else
    print_status "Node.js already installed: $(node --version)"
fi

# Install PostgreSQL
if ! command -v psql &> /dev/null; then
    print_status "Installing PostgreSQL..."
    sudo apt install -y postgresql postgresql-contrib
    sudo systemctl start postgresql
    sudo systemctl enable postgresql
else
    print_status "PostgreSQL already installed"
fi

# Install Redis
if ! command -v redis-cli &> /dev/null; then
    print_status "Installing Redis..."
    sudo apt install -y redis-server
    sudo systemctl start redis-server
    sudo systemctl enable redis-server
else
    print_status "Redis already installed"
fi

# Install Nginx
if ! command -v nginx &> /dev/null; then
    print_status "Installing Nginx..."
    sudo apt install -y nginx
    sudo systemctl start nginx
    sudo systemctl enable nginx
else
    print_status "Nginx already installed"
fi

# Install PM2
if ! command -v pm2 &> /dev/null; then
    print_status "Installing PM2..."
    sudo npm install -g pm2
    pm2 startup systemd -u $USER --hp $HOME
else
    print_status "PM2 already installed"
fi

# Clone or update repository
if [ ! -d "$PROJECT_DIR" ]; then
    print_status "Cloning repository..."
    sudo mkdir -p $PROJECT_DIR
    sudo chown $USER:$USER $PROJECT_DIR
    git clone $REPO_URL $PROJECT_DIR
else
    print_status "Updating repository..."
    cd $PROJECT_DIR
    git pull origin $BRANCH
fi

cd $PROJECT_DIR

# Setup database
print_status "Setting up database..."
sudo -u postgres psql -c "CREATE DATABASE mgnrega_dashboard;" 2>/dev/null || print_warning "Database already exists"
sudo -u postgres psql -c "CREATE USER mgnrega WITH PASSWORD 'your_secure_password';" 2>/dev/null || print_warning "User already exists"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE mgnrega_dashboard TO mgnrega;"

# Install backend dependencies
print_status "Installing backend dependencies..."
cd $PROJECT_DIR/backend
npm install

# Setup environment files
if [ ! -f ".env" ]; then
    print_status "Creating backend .env file..."
    cp .env.example .env
    print_warning "Please update backend/.env with your configuration"
fi

# Run database migrations
print_status "Running database migrations..."
npm run migrate

# Seed database
print_status "Seeding database..."
npm run seed

# Install frontend dependencies
print_status "Installing frontend dependencies..."
cd $PROJECT_DIR/frontend
npm install

# Setup frontend environment
if [ ! -f ".env.local" ]; then
    print_status "Creating frontend .env.local file..."
    cp .env.local.example .env.local
    print_warning "Please update frontend/.env.local with your configuration"
fi

# Build frontend
print_status "Building frontend..."
npm run build

# Setup Nginx
print_status "Configuring Nginx..."
sudo cp $PROJECT_DIR/deployment/nginx.conf /etc/nginx/sites-available/mgnrega-dashboard
sudo ln -sf /etc/nginx/sites-available/mgnrega-dashboard /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Setup PM2
print_status "Setting up PM2 processes..."
cd $PROJECT_DIR
pm2 delete all 2>/dev/null || true
pm2 start deployment/ecosystem.config.js
pm2 save

# Install Certbot for SSL (optional)
print_warning "To enable HTTPS, run:"
echo "sudo apt install certbot python3-certbot-nginx"
echo "sudo certbot --nginx -d your-domain.com -d www.your-domain.com"

print_status "Deployment complete! 🎉"
print_status "Frontend: http://your-server-ip:3000"
print_status "Backend API: http://your-server-ip:4000"
print_status "Check logs: pm2 logs"
print_status "Check status: pm2 status"

echo ""
print_warning "Next steps:"
echo "1. Update backend/.env with your database credentials and API keys"
echo "2. Update frontend/.env.local with your API URL"
echo "3. Update deployment/nginx.conf with your domain name"
echo "4. Install SSL certificate using Certbot"
echo "5. Restart services: pm2 restart all && sudo systemctl reload nginx"
