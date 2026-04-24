@echo off
chcp 65001 >nul 2>&1

echo.
echo ============================================
echo      Personal Website Launcher
echo ============================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed
    echo.
    echo Please install Node.js from:
    echo https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo [OK] Node.js is installed

REM Change to script directory
cd /d "%~dp0"

REM Check if launch.js exists
if not exist "launch.js" (
    echo [ERROR] launch.js not found
    echo.
    pause
    exit /b 1
)

echo [OK] launch.js found
echo.
echo Starting server...
echo.

REM Run the launch script
node launch.js

pause
