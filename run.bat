@echo off
REM AICraft Production Startup Script (Windows)
REM Handles dependencies, models, and server startup

echo.
echo 🚀 Starting AICraft Backend...
echo ================================
echo.

REM Check Python installation
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python not found. Please install Python 3.9+
    exit /b 1
)

for /f "tokens=*" %%i in ('python --version') do set PYTHON_VERSION=%%i
echo ✓ %PYTHON_VERSION% found
echo.

REM Create virtual environment if not exists
if not exist "venv" (
    echo 📦 Creating Python virtual environment...
    python -m venv venv
    echo.
)

REM Activate virtual environment
call venv\Scripts\activate.bat

REM Install/update dependencies
echo 📥 Installing dependencies...
pip install -r requirements.txt
echo.

REM Create necessary directories
if not exist "uploads" mkdir uploads

REM Load environment variables
if exist ".env" (
    for /f "delims== tokens=1,*" %%i in (.env) do set %%i=%%j
)

REM Check model files
echo 🤖 Checking trained models...
if not exist "127179066\checkpoints" (
    echo ⚠️  Model files not found in 127179066^/
)
echo.

REM Start Flask server
echo 🌐 Starting Flask server...
echo 📍 Access at http://localhost:5000/html/index.html
echo.

REM Start Flask
python app.py

pause
