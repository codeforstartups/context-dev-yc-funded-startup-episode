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

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```
