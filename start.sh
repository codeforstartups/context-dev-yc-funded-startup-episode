#!/usr/bin/env bash
# Set up, build, and run BOTH services — in detached `screen` sessions when
# available, so they keep running after you disconnect.
#   - Backend  (FastAPI + LangGraph) → port from backend/.env       (PORT, default 8421)
#   - Frontend (Next.js, production)  → port from frontend/.env.local (FRONTEND_PORT, default 3791)
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"

# Read the chosen ports from the env files (fallback to defaults).
BACKEND_PORT="$(grep -E '^PORT=' "$ROOT/backend/.env" 2>/dev/null | head -1 | cut -d= -f2 | tr -d '[:space:]')"
BACKEND_PORT="${BACKEND_PORT:-8421}"
FRONTEND_PORT="$(grep -E '^FRONTEND_PORT=' "$ROOT/frontend/.env.local" 2>/dev/null | head -1 | cut -d= -f2 | tr -d '[:space:]')"
FRONTEND_PORT="${FRONTEND_PORT:-3791}"

echo "============================================"
echo "  ScrapeFlow — full stack"
echo "  backend  : http://localhost:$BACKEND_PORT"
echo "  frontend : http://localhost:$FRONTEND_PORT"
echo "============================================"

wait_for_backend() {
  echo "Waiting for backend health on :$BACKEND_PORT ..."
  for i in $(seq 1 90); do
    if curl -s -o /dev/null "http://localhost:$BACKEND_PORT/health" 2>/dev/null; then
      echo "Backend is up."
      return 0
    fi
    sleep 2
  done
  echo "(backend didn't answer yet — check its logs)"
}

if command -v screen >/dev/null 2>&1; then
  echo ">>> Launching in detached screen sessions: sf-backend, sf-frontend"
  # Kill any previous sessions with the same names.
  screen -S sf-backend -X quit >/dev/null 2>&1 || true
  screen -S sf-frontend -X quit >/dev/null 2>&1 || true

  screen -dmS sf-backend bash "$ROOT/backend/run.sh"
  wait_for_backend
  screen -dmS sf-frontend bash "$ROOT/frontend/run.sh"

  echo ""
  echo "Done. Both services are running in screen."
  echo "  screen -ls                 # list sessions"
  echo "  screen -r sf-backend       # attach to backend  (detach: Ctrl+A then D)"
  echo "  screen -r sf-frontend      # attach to frontend (detach: Ctrl+A then D)"
  echo "  screen -S sf-backend -X quit && screen -S sf-frontend -X quit   # stop both"
else
  echo ">>> 'screen' not found — running backend in background, frontend in foreground."
  echo "    (Install screen for detached sessions: sudo apt install screen)"
  bash "$ROOT/backend/run.sh" &
  BACKEND_PID=$!
  trap 'echo; echo "Stopping backend..."; kill $BACKEND_PID 2>/dev/null || true' EXIT INT TERM
  wait_for_backend
  bash "$ROOT/frontend/run.sh"
fi
