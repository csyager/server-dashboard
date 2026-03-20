#!/usr/bin/env bash
# setup.sh — install dependencies for both backend and frontend
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "==> Installing backend dependencies"
cd "$SCRIPT_DIR/backend"
npm install

echo ""
echo "==> Installing frontend dependencies"
cd "$SCRIPT_DIR/frontend"
npm install

echo ""
echo "==> Done! Next steps:"
echo ""
echo "  1. Create backend/.env from the example:"
echo "       cp backend/.env.example backend/.env"
echo "       \$EDITOR backend/.env"
echo ""
echo "  2. Run in development mode (two terminals):"
echo "       cd backend && npm run dev"
echo "       cd frontend && npm run dev"
echo ""
echo "  3. Visit http://localhost:5173"
