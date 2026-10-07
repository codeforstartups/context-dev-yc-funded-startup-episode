#!/usr/bin/env bash
# Set up, build, and run BOTH the backend and the frontend.
#   - Backend  (FastAPI + LangGraph) → http://localhost:8000  (runs in background)
#   - Frontend (Next.js, production)  → http://localhost:3000  (runs in foreground)
# Ctrl+C stops both.
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"

echo "============================================"
echo "  ScrapeFlow — full stack setup + run"
echo "============================================"

echo ""
echo ">>> [1/2] Backend"
bash "$ROOT/backend/run.sh" &
BACKEND_PID=$!

# Stop the backend when this script exits.
cleanup() {
  echo ""
  echo "Stopping backend (pid $BACKEND_PID)..."
  kill "$BACKEND_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

# Give the backend a moment to install deps / boot.
echo "Waiting for backend to come up..."
for i in $(seq 1 60); do
  if curl -s -o /dev/null http://localhost:8000/health 2>/dev/null; then
    echo "Backend is up."
    break
  fi
  sleep 2
done

echo ""
echo ">>> [2/2] Frontend"
bash "$ROOT/frontend/run.sh"
