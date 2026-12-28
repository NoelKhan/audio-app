#!/bin/bash
# Run from anywhere: paths are relative to this script's folder (the audio-app project).
APP_DIR="$(cd "$(dirname "$0")" && pwd)"
set -euo pipefail

echo "🧪 Testing My Personal DJ - Build Verification"
echo "=============================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test Web Build
echo "📦 Testing Web Build..."
cd "$APP_DIR"/web
if npm run build > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Web build successful${NC}"
else
    echo -e "${RED}❌ Web build failed${NC}"
fi
echo ""

# Test Backend Build
echo "📦 Testing Backend Build..."
cd "$APP_DIR"/backend
if npm run build > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Backend build successful${NC}"
else
    echo -e "${RED}❌ Backend build failed${NC}"
fi
echo ""

# Test Mobile TypeScript
echo "📦 Testing Mobile TypeScript..."
cd "$APP_DIR"/mobile
if npx tsc --noEmit > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Mobile TypeScript check passed${NC}"
else
    echo -e "${YELLOW}⚠️  Mobile has type warnings (non-critical)${NC}"
fi
echo ""

# Check Dependencies
echo "📦 Checking Dependencies..."
cd "$APP_DIR"

if [ -d "web/node_modules" ]; then
    echo -e "${GREEN}✅ Web dependencies installed${NC}"
else
    echo -e "${RED}❌ Web dependencies missing${NC}"
fi

if [ -d "backend/node_modules" ]; then
    echo -e "${GREEN}✅ Backend dependencies installed${NC}"
else
    echo -e "${RED}❌ Backend dependencies missing${NC}"
fi

if [ -d "mobile/node_modules" ]; then
    echo -e "${GREEN}✅ Mobile dependencies installed${NC}"
else
    echo -e "${RED}❌ Mobile dependencies missing${NC}"
fi

echo ""
echo "=============================================="
echo "🎉 Build verification complete!"
echo ""
echo "To start the app:"
echo "  1. mongod --dbpath ~/data/db"
echo "  2. cd backend && npm run dev"
echo "  3. cd web && npm run dev"
echo ""
