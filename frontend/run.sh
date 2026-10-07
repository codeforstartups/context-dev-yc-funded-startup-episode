#!/usr/bin/env bash
# Setup + build + run the ScrapeFlow frontend (Next.js).
# Installs deps, ensures .env.local, builds, then serves the production build.
set -e
cd "$(dirname "$0")"

echo "==> ScrapeFlow frontend setup"

echo "    Installing dependencies..."
npm install

if [ ! -f ".env.local" ]; then
  echo "    No .env.local found — creating from .env.local.example."
  echo "    >>> Add your Firebase keys to frontend/.env.local <<<"
  cp .env.local.example .env.local
fi

echo "    Building..."
npm run build

# Port: env PORT > FRONTEND_PORT= in .env.local > 3791
PORT="${PORT:-$(grep -E '^FRONTEND_PORT=' .env.local 2>/dev/null | head -1 | cut -d= -f2 | tr -d '[:space:]')}"
PORT="${PORT:-3791}"
echo "==> Starting frontend on http://localhost:$PORT  (Ctrl+C to stop)"
exec npm run start -- -p "$PORT"
