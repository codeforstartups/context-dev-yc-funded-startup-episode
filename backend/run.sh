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
  python -m venv .venv || py -m venv .venv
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

PORT="${PORT:-8000}"
echo "==> Starting backend on http://localhost:$PORT  (Ctrl+C to stop)"
exec "$PY" -m uvicorn app.main:app --host 0.0.0.0 --port "$PORT" --reload
