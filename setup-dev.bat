@echo off
REM Development Setup Script for MGNREGA Dashboard (Windows)
REM Run this script to set up your local development environment

echo Starting MGNREGA Dashboard development environment setup...
echo.

REM Check Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed. Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
) else (
    echo [OK] Node.js found
    node --version
)

REM Check PostgreSQL
where psql >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] PostgreSQL not found. Please install PostgreSQL 14+
) else (
    echo [OK] PostgreSQL found
)

REM Check Redis
where redis-cli >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] Redis not found. Please install Redis 6+
) else (
    echo [OK] Redis found
)

echo.
echo Setting up backend...
cd backend

if not exist ".env" (
    copy .env.example .env
    echo [OK] Created backend\.env file
    echo [WARNING] Please update backend\.env with your configuration
) else (
    echo [OK] Backend .env file already exists
)

echo Installing backend dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install backend dependencies
    cd ..
    pause
    exit /b 1
)

echo Running database migrations...
call npm run migrate
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] Migration failed. Make sure PostgreSQL is running and credentials are correct.
)

echo Seeding database...
call npm run seed
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] Seeding failed. Check your database connection.
)

cd ..

echo.
echo Setting up frontend...
cd frontend

if not exist ".env.local" (
    copy .env.local.example .env.local
    echo [OK] Created frontend\.env.local file
) else (
    echo [OK] Frontend .env.local file already exists
)

echo Installing frontend dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install frontend dependencies
    cd ..
    pause
    exit /b 1
)

cd ..

echo.
echo ========================================
echo Development environment setup complete!
echo ========================================
echo.
echo To start the application:
echo.
echo Terminal 1 (Backend):
echo   cd backend
echo   npm run dev
echo.
echo Terminal 2 (Frontend):
echo   cd frontend
echo   npm run dev
echo.
echo Then open http://localhost:3000 in your browser
echo.
pause
