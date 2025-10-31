# MGNREGA Performance Dashboard - Deployment Guide

This guide will help you deploy the MGNREGA Performance Dashboard on a VPS (DigitalOcean, Hetzner, AWS EC2, etc.).

## Prerequisites

- Ubuntu 20.04+ VPS with at least 2GB RAM
- Domain name (optional, for HTTPS)
- SSH access to your server

## Quick Deployment

### Option 1: Automated Script

1. SSH into your server:
```bash
ssh user@your-server-ip
```

2. Download and run the deployment script:
```bash
curl -O https://raw.githubusercontent.com/your-repo/deploy.sh
chmod +x deploy.sh
./deploy.sh
```

3. Follow the prompts and update configuration files as needed.

### Option 2: Manual Deployment

#### 1. Update System and Install Dependencies

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install Redis
sudo apt install -y redis-server

# Install Nginx
sudo apt install -y nginx

# Install PM2
sudo npm install -g pm2
```

#### 2. Setup Database

```bash
# Create database and user
sudo -u postgres psql << EOF
CREATE DATABASE mgnrega_dashboard;
CREATE USER mgnrega WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE mgnrega_dashboard TO mgnrega;
\q
EOF
```

#### 3. Clone and Setup Project

```bash
# Create project directory
sudo mkdir -p /var/www/mgnrega-dashboard
sudo chown $USER:$USER /var/www/mgnrega-dashboard
cd /var/www/mgnrega-dashboard

# Clone repository
git clone your-repo-url .

# Setup backend
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
nano .env

# Run migrations and seed
npm run migrate
npm run seed

# Setup frontend
cd ../frontend
npm install
cp .env.local.example .env.local
# Edit .env.local with your configuration
nano .env.local

# Build frontend
npm run build
```

#### 4. Configure Nginx

```bash
# Copy Nginx configuration
sudo cp deployment/nginx.conf /etc/nginx/sites-available/mgnrega-dashboard

# Update the configuration with your domain
sudo nano /etc/nginx/sites-available/mgnrega-dashboard

# Enable site
sudo ln -s /etc/nginx/sites-available/mgnrega-dashboard /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

#### 5. Setup PM2

```bash
# Start applications
pm2 start deployment/ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup systemd
```

#### 6. Setup SSL (Optional but Recommended)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Test automatic renewal
sudo certbot renew --dry-run
```

## Option 3: Docker Deployment

```bash
# Install Docker and Docker Compose
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Clone repository
git clone your-repo-url mgnrega-dashboard
cd mgnrega-dashboard

# Update environment variables in docker-compose.yml

# Start services
docker-compose up -d

# Check logs
docker-compose logs -f
```

## Environment Variables

### Backend (.env)

```env
DATABASE_URL=postgresql://mgnrega:your_password@localhost:5432/mgnrega_dashboard
REDIS_URL=redis://localhost:6379
PORT=4000
NODE_ENV=production
DATA_GOV_API_KEY=your_data_gov_api_key
NOMINATIM_EMAIL=your_email@example.com
FRONTEND_URL=https://your-domain.com
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=https://your-domain.com
```

## Post-Deployment

### 1. Verify Services

```bash
# Check PM2 status
pm2 status

# Check logs
pm2 logs

# Check Nginx status
sudo systemctl status nginx

# Check PostgreSQL
sudo systemctl status postgresql

# Check Redis
sudo systemctl status redis-server
```

### 2. Test Application

- Frontend: `https://your-domain.com`
- Backend API: `https://your-domain.com/api/districts`
- Health Check: `https://your-domain.com/api/health`

### 3. Monitor Application

```bash
# View PM2 dashboard
pm2 monit

# View specific logs
pm2 logs mgnrega-backend
pm2 logs mgnrega-frontend

# View Nginx logs
sudo tail -f /var/log/nginx/mgnrega_access.log
sudo tail -f /var/log/nginx/mgnrega_error.log
```

## Maintenance

### Update Application

```bash
cd /var/www/mgnrega-dashboard
git pull origin main

# Update backend
cd backend
npm install
npm run migrate

# Update frontend
cd ../frontend
npm install
npm run build

# Restart services
pm2 restart all
```

### Backup Database

```bash
# Create backup
pg_dump -U mgnrega mgnrega_dashboard > backup_$(date +%Y%m%d).sql

# Restore backup
psql -U mgnrega mgnrega_dashboard < backup_20231125.sql
```

### Scale Application

```bash
# Increase backend instances
pm2 scale mgnrega-backend +2

# Decrease backend instances
pm2 scale mgnrega-backend 2
```

## Troubleshooting

### Application won't start

```bash
# Check PM2 logs
pm2 logs

# Restart services
pm2 restart all

# Check system resources
free -h
df -h
```

### Database connection issues

```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Check database connections
sudo -u postgres psql -c "SELECT * FROM pg_stat_activity;"

# Restart PostgreSQL
sudo systemctl restart postgresql
```

### Nginx errors

```bash
# Test Nginx configuration
sudo nginx -t

# Check Nginx logs
sudo tail -f /var/log/nginx/error.log

# Restart Nginx
sudo systemctl restart nginx
```

## Security Checklist

- [ ] Change default database passwords
- [ ] Setup firewall (UFW)
- [ ] Enable SSL/HTTPS
- [ ] Setup automated backups
- [ ] Enable fail2ban
- [ ] Keep system updated
- [ ] Monitor logs regularly
- [ ] Use environment variables for secrets

## Support

For issues or questions, please create an issue on the GitHub repository.

## License

MIT License - Build for Bharat Fellowship Project
