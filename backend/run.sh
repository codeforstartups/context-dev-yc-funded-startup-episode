#!/usr/bin/env bash
# Setup + run the ScrapeFlow backend (FastAPI + LangGraph).
# Creates a venv, installs deps, ensures .env, then starts uvicorn.
set -e
cd "$(dirname "$0")"

echo "==> ScrapeFlow backend setup"

# Locate (or create) the virtualenv's python — handle Windows + Unix layouts.
venv_python() {
  if [ -f ".venv/Scripts/python.exe" ]; then echo ".venv/Scripts/python.exe";
  elif [ -f ".venv/bin/python" ]; then echo ".venv/bin/python";
  else echo ""; fi
}

PY="$(venv_python)"
if [ -z "$PY" ]; then
  echo "    Creating virtualenv (.venv)..."
  # Find a system python — prefer python3.
  PYBIN=""
  for c in python3 python py; do
    if command -v "$c" >/dev/null 2>&1; then PYBIN="$c"; break; fi
  done
  if [ -z "$PYBIN" ]; then
    echo "ERROR: no Python found (tried python3, python, py). Install Python 3.9+." >&2
    exit 1
  fi
  "$PYBIN" -m venv .venv
  PY="$(venv_python)"
fi

echo "    Installing dependencies..."
"$PY" -m pip install --upgrade pip -q
"$PY" -m pip install -r requirements.txt -q

if [ ! -f ".env" ]; then
  echo "    No .env found — creating from .env.example."
  echo "    >>> Add your OPENAI_API_KEY (and others) to backend/.env <<<"
  cp .env.example .env
fi

# Port: env PORT > PORT= in .env > 8421
PORT="${PORT:-$(grep -E '^PORT=' .env 2>/dev/null | head -1 | cut -d= -f2 | tr -d '[:space:]')}"
PORT="${PORT:-8421}"
echo "==> Starting backend on http://localhost:$PORT  (Ctrl+C to stop)"
exec "$PY" -m uvicorn app.main:app --host 0.0.0.0 --port "$PORT" --reload
