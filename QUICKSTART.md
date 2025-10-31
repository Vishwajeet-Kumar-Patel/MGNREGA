# Quick Start Guide

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed:
- Node.js 18+ ([Download](https://nodejs.org/))
- PostgreSQL 14+ ([Download](https://www.postgresql.org/download/))
- Redis 6+ ([Download](https://redis.io/download))

### Installation Steps

#### 1. Clone the Repository

```bash
git clone https://github.com/your-username/mgnrega-dashboard.git
cd mgnrega-dashboard
```

#### 2. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your database credentials
# On Windows: notepad .env
# On Mac/Linux: nano .env

# Run database migrations
npm run migrate

# Seed database with sample data
npm run seed

# Start backend server
npm run dev
```

Backend will be available at: http://localhost:4000

#### 3. Setup Frontend

Open a new terminal window:

```bash
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.local.example .env.local

# Edit .env.local if needed
# On Windows: notepad .env.local
# On Mac/Linux: nano .env.local

# Start frontend server
npm run dev
```

Frontend will be available at: http://localhost:3000

#### 4. Verify Installation

1. Open your browser and go to http://localhost:3000
2. You should see the MGNREGA Dashboard
3. Try selecting a district from the dropdown
4. View performance metrics and trends

### Database Setup (Detailed)

If you need to manually create the database:

```bash
# Connect to PostgreSQL (Windows)
psql -U postgres

# OR on Mac/Linux
sudo -u postgres psql

# Create database
CREATE DATABASE mgnrega_dashboard;

# Create user
CREATE USER mgnrega WITH PASSWORD 'your_password';

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE mgnrega_dashboard TO mgnrega;

# Exit
\q
```

Then update your `backend/.env` file with these credentials.

### Common Issues

#### Port Already in Use

If you get an error that port 3000 or 4000 is already in use:

**Windows:**
```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID with the actual process ID)
taskkill /PID <PID> /F
```

**Mac/Linux:**
```bash
# Find and kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

#### Database Connection Error

Make sure:
1. PostgreSQL is running
2. Database credentials in `.env` are correct
3. Database exists and user has permissions

**Check PostgreSQL status:**

Windows: Check Services app (Win+R, type `services.msc`)
Mac: `brew services list`
Linux: `sudo systemctl status postgresql`

#### Redis Connection Error

Make sure Redis is running:

Windows: Check if redis-server.exe is running
Mac: `brew services start redis`
Linux: `sudo systemctl start redis-server`

### Next Steps

1. ✅ Explore the dashboard interface
2. ✅ Test district selection and auto-detect features
3. ✅ View performance metrics and trends
4. ✅ Toggle between English and Hindi
5. ✅ Test text-to-speech functionality
6. 📚 Read the full documentation in [README.md](README.md)
7. 🚀 Deploy to production (see [deployment/README.md](deployment/README.md))

### Development Commands

**Backend:**
```bash
npm run dev      # Start development server
npm start        # Start production server
npm run migrate  # Run database migrations
npm run seed     # Seed database with sample data
npm run etl      # Run ETL job manually
```

**Frontend:**
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm start        # Start production server
npm run lint     # Run linter
```

### Testing the ETL Job

To manually fetch and update MGNREGA data:

```bash
cd backend
npm run etl
```

This will fetch the latest data and update the database.

### API Testing

You can test the API endpoints using your browser or a tool like Postman:

- Get all districts: http://localhost:4000/api/districts
- Get district performance: http://localhost:4000/api/district/1/performance
- Health check: http://localhost:4000/health

### Need Help?

- 📖 Read the full [README.md](README.md)
- 🐛 Found a bug? Create an issue on GitHub
- 💬 Questions? Check the documentation or create a discussion

---

**Happy Coding! 🎉**

*Build for Bharat Fellowship Project*
