#!/bin/bash

# My Personal DJ - Quick Start Script
# This script sets up and runs the complete application

set -e

echo "🎵 My Personal DJ - Quick Start Setup"
echo "===================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if MongoDB is running
echo -e "${BLUE}Checking MongoDB...${NC}"
if ! pgrep -x "mongod" > /dev/null; then
    echo -e "${YELLOW}MongoDB is not running. Please start MongoDB first:${NC}"
    echo "  mongod --dbpath /path/to/data"
    echo ""
    read -rp "Press Enter once MongoDB is running..."
fi

# Backend setup
echo -e "${BLUE}Setting up Backend...${NC}"
cd backend

if [ ! -f ".env" ]; then
    echo -e "${YELLOW}Creating .env file...${NC}"
    cp .env.example .env
    echo -e "${GREEN}✓ .env created. Please update with your settings if needed.${NC}"
fi

if [ ! -d "node_modules" ]; then
    echo -e "${BLUE}Installing backend dependencies...${NC}"
    npm install
    echo -e "${GREEN}✓ Backend dependencies installed${NC}"
fi

echo -e "${BLUE}Starting backend server...${NC}"
npm run dev &
BACKEND_PID=$!
echo -e "${GREEN}✓ Backend running on http://localhost:5000 (PID: $BACKEND_PID)${NC}"

cd ..

# Web app setup
echo -e "${BLUE}Setting up Web App...${NC}"
cd web

if [ ! -d "node_modules" ]; then
    echo -e "${BLUE}Installing web dependencies...${NC}"
    npm install
    echo -e "${GREEN}✓ Web dependencies installed${NC}"
fi

echo -e "${BLUE}Starting web development server...${NC}"
npm run dev &
WEB_PID=$!
echo -e "${GREEN}✓ Web app running on http://localhost:3000 (PID: $WEB_PID)${NC}"

cd ..

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}🎉 My Personal DJ is now running!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "📱 Web App: http://localhost:3000"
echo "🔌 Backend API: http://localhost:5000"
echo "📖 API Health: http://localhost:5000/health"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop all services${NC}"
echo ""

# Wait for Ctrl+C
trap 'echo "Stopping services..."; kill "$BACKEND_PID" "$WEB_PID" 2>/dev/null; exit' INT

# Keep script running
wait
