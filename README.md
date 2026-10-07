# ScrapeFlow

The web **{context}** API for agents — scrape, search, crawl, map, brand data,
batches, and monitors, from one serverless API. A cheaper alternative to
Context.dev, built on AWS Lambda + DynamoDB + SQS/SNS fan-out.

## Repo layout

```
.
├── frontend/   # Next.js (JS) + Tailwind — landing page + dashboard  (built first)
└── backend/    # AWS serverless API — plan in backend/README.md       (phase 2)
```

## Status

- ✅ **Frontend** — landing page, pricing, and full dashboard (mock data).
- ⏳ **Backend** — planned; see [`backend/README.md`](backend/README.md).

## Run everything (one command)

From the repo root (Git Bash / WSL / macOS / Linux):

```bash
bash start.sh
```

This sets up, builds, and runs **both** services:
- Backend (FastAPI + LangGraph) → http://localhost:8000 (background)
- Frontend (Next.js, production) → http://localhost:3000 (foreground)

`Ctrl+C` stops both. The scripts create `.env` / `.env.local` from the examples
if missing — **add your keys** (OpenAI in `backend/.env`, Firebase in
`frontend/.env.local`).

### Or run them separately

```bash
bash backend/run.sh     # venv + pip install + uvicorn (port 8000)
bash frontend/run.sh    # npm install + build + start  (port 3000)
```

Override a port with `PORT=8080 bash backend/run.sh`.
