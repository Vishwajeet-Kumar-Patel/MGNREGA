# Windows Installation Guide

This guide will help you set up the MGNREGA Dashboard on Windows 10/11.

## Prerequisites Installation

### 1. Install Node.js

1. Download Node.js 18+ from https://nodejs.org/
2. Run the installer
3. Verify installation:
   ```cmd
   node --version
   npm --version
   ```

### 2. Install PostgreSQL

1. Download PostgreSQL 14+ from https://www.postgresql.org/download/windows/
2. Run the installer
3. **Remember the password you set for the postgres user!**
4. Keep default port (5432)
5. Verify installation:
   ```cmd
   psql --version
   ```

### 3. Install Redis

**Option A: Using Windows Subsystem for Linux (WSL)**
1. Enable WSL: Open PowerShell as Administrator
   ```powershell
   wsl --install
   ```
2. Install Ubuntu from Microsoft Store
3. Install Redis in WSL:
   ```bash
   sudo apt update
   sudo apt install redis-server
   sudo service redis-server start
   ```

**Option B: Using Memurai (Redis alternative for Windows)**
1. Download from https://www.memurai.com/get-memurai
2. Install and start the service

**Option C: Using Docker Desktop**
1. Install Docker Desktop from https://www.docker.com/products/docker-desktop
2. Run Redis container:
   ```cmd
   docker run -d -p 6379:6379 redis:alpine
   ```

## Project Setup

### Step 1: Download the Project

1. Open Command Prompt or PowerShell
2. Navigate to your desired location:
   ```cmd
   cd C:\Users\YourUsername\Desktop\new
   ```

### Step 2: Setup Database

1. Open pgAdmin 4 (installed with PostgreSQL)
2. Connect to your PostgreSQL server
3. Create a new database named `mgnrega_dashboard`

**OR via Command Line:**

```cmd
psql -U postgres

CREATE DATABASE mgnrega_dashboard;
\q
```

### Step 3: Automated Setup (Recommended)

Simply run the setup script:

```cmd
setup-dev.bat
```

This will:
- Create environment files
- Install all dependencies
- Setup database
- Seed sample data

### Step 4: Manual Setup (If automated fails)

**Backend Setup:**

```cmd
cd backend
npm install
copy .env.example .env
notepad .env
```

Edit `.env` file with your settings:
```env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/mgnrega_dashboard
REDIS_URL=redis://localhost:6379
PORT=4000
```

Run migrations and seed:
```cmd
npm run migrate
npm run seed
```

**Frontend Setup:**

Open a new Command Prompt:
```cmd
cd frontend
npm install
copy .env.local.example .env.local
```

### Step 5: Start the Application

**Terminal 1 - Backend:**
```cmd
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```cmd
cd frontend
npm run dev
```

### Step 6: Open in Browser

Navigate to: http://localhost:3000

## Common Windows Issues

### Issue 1: "npm is not recognized"

**Solution:**
1. Close and reopen Command Prompt
2. Or add Node.js to PATH:
   - Open System Properties → Environment Variables
   - Add `C:\Program Files\nodejs` to PATH

### Issue 2: "psql is not recognized"

**Solution:**
Add PostgreSQL to PATH:
1. Find PostgreSQL bin folder (usually `C:\Program Files\PostgreSQL\14\bin`)
2. Add to System PATH variable

### Issue 3: Port Already in Use

**Find and kill process:**
```cmd
netstat -ano | findstr :3000
taskkill /PID <ProcessID> /F
```

### Issue 4: Redis Connection Failed

**Solutions:**
- If using WSL: Start Redis service
  ```bash
  sudo service redis-server start
  ```
- If using Memurai: Check if service is running in Services app
- If using Docker: Ensure Docker is running
  ```cmd
  docker ps
  ```

### Issue 5: Database Connection Error

**Check if PostgreSQL is running:**
1. Press Win+R, type `services.msc`
2. Find "postgresql-x64-14"
3. Ensure it's running

**Verify credentials:**
```cmd
psql -U postgres -d mgnrega_dashboard
```

### Issue 6: Permission Denied

**Run Command Prompt as Administrator:**
1. Search for "cmd" in Start Menu
2. Right-click → "Run as administrator"

## Visual Studio Code Setup (Optional)

1. Install VS Code from https://code.visualstudio.com/
2. Install recommended extensions:
   - ESLint
   - Prettier
   - PostgreSQL
   - Thunder Client (for API testing)

3. Open project:
   ```cmd
   cd C:\Users\YourUsername\Desktop\new
   code .
   ```

## Testing the Installation

### 1. Test Backend API

Open browser and visit:
- http://localhost:4000/health
- http://localhost:4000/api/districts

You should see JSON responses.

### 2. Test Frontend

Open: http://localhost:3000

You should see the dashboard with district selector.

### 3. Test Database

```cmd
psql -U postgres -d mgnrega_dashboard
SELECT COUNT(*) FROM districts;
SELECT COUNT(*) FROM mgnrega_snapshots;
\q
```

You should see 30 districts and 360 snapshots.

## Development Workflow

### Daily Startup:

1. **Start PostgreSQL** (usually auto-starts)
2. **Start Redis:**
   - WSL: `sudo service redis-server start`
   - Memurai: Check Services app
   - Docker: `docker start <redis-container-id>`

3. **Start Backend:**
   ```cmd
   cd backend
   npm run dev
   ```

4. **Start Frontend:**
   ```cmd
   cd frontend
   npm run dev
   ```

### Making Changes:

- Backend changes: Automatically reloaded (nodemon)
- Frontend changes: Automatically reloaded (Next.js hot reload)
- Database changes: Run new migrations

## Useful Commands

### Database Commands:

```cmd
# Connect to database
psql -U postgres -d mgnrega_dashboard

# List all tables
\dt

# Describe a table
\d districts

# Run a query
SELECT * FROM districts LIMIT 5;

# Exit
\q
```

### npm Commands:

```cmd
# Install new package
npm install package-name

# Update packages
npm update

# Check for outdated packages
npm outdated

# Clear cache (if issues)
npm cache clean --force
```

### Git Commands (if using version control):

```cmd
git status
git add .
git commit -m "Your message"
git push
```

## Performance Tips

1. **Use SSD** for better database performance
2. **Increase Node.js memory** if needed:
   ```cmd
   set NODE_OPTIONS=--max-old-space-size=4096
   ```
3. **Close unnecessary applications** while developing

## Backup

### Backup Database:

```cmd
pg_dump -U postgres mgnrega_dashboard > backup.sql
```

### Restore Database:

```cmd
psql -U postgres mgnrega_dashboard < backup.sql
```

## Next Steps

1. ✅ Complete installation
2. ✅ Test all features
3. 📖 Read [QUICKSTART.md](QUICKSTART.md) for detailed usage
4. 🚀 Check [deployment/README.md](deployment/README.md) for production deployment

## Need Help?

- Check error messages carefully
- Ensure all services are running
- Verify environment variables
- Check firewall settings
- Try running as Administrator
- Restart your computer if all else fails

## Resources

- Node.js: https://nodejs.org/en/docs/
- PostgreSQL: https://www.postgresql.org/docs/
- Redis: https://redis.io/documentation
- Next.js: https://nextjs.org/docs
- Express: https://expressjs.com/

---

**Happy Coding on Windows! 🪟🚀**

*Build for Bharat Fellowship Project*
