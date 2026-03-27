#!/bin/bash

# AICraft Production Startup Script
# Handles dependencies, models, and server startup

echo "🚀 Starting AICraft Backend..."
echo "================================"

# Check Python installation
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 not found. Please install Python 3.9+"
    exit 1
fi

echo "✓ Python $(python3 --version) found"

# Create virtual environment if not exists
if [ ! -d "venv" ]; then
    echo "📦 Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install/update dependencies
echo "📥 Installing dependencies..."
pip install -r requirements.txt

# Create necessary directories
mkdir -p uploads

# Load environment variables
if [ -f ".env" ]; then
    source .env
else
    echo "⚠️  .env file not found. Copy from .env.example"
fi

# Check model files
echo "🤖 Checking trained models..."
if [ ! -d "127179066/checkpoints" ]; then
    echo "⚠️  Model files not found in 127179066/"
fi

# Start Flask server
echo "🌐 Starting Flask server..."
echo "📍 Access at http://localhost:5000/html/index.html"
echo ""

# Use gunicorn for production, Flask for development
if [ "$FLASK_ENV" == "production" ]; then
    gunicorn -w 4 -b 0.0.0.0:${PORT:-5000} app:app --timeout 120
else
    python3 app.py
fi
