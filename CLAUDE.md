# CLAUDE.md — ScrapeFlow

Context for AI coding sessions. Read this first.

## What we're building

**ScrapeFlow** — "The web {context} API for agents." A web-data API
(scrape, search, answers, crawl, map, brand data, batches, monitors) that is a
**cheaper, better alternative to Context.dev**, built on an **AWS serverless
backend** (Lambda + DynamoDB + SQS + SNS fan-out). Positioning: cheap +
competitive (Indian-market sensibility), high credit allowances, real
serverless unit economics passed to customers.

Not affiliated with Y Combinator — do **not** add any YC / "Backed by
Combinator" branding.

## Repo layout

```
E:\context-dev-yc-funded-startup-episode\
├── CLAUDE.md              # this file
├── firebase.md           # raw Firebase creds the user pasted (secret; gitignore if repo added)
├── README.md             # repo overview
├── frontend/             # Next.js 14 (App Router, JavaScript) + Tailwind — BUILT
└── backend/              # AWS serverless plan only (README) — PHASE 2, NOT built yet
```

## Build order / status

1. ✅ **Frontend** — landing, pricing, docs, dashboard, auth, profile. DONE.
2. ✅ **Backend** — FastAPI + LangChain/LangGraph multi-agent pipeline. BUILT
   & runs. Needs an LLM key for the agent endpoints (see below).
3. 🔌 **Frontend ↔ Backend** — connected. `lib/scrapeflowClient.js` + the Data
   APIs playground call the live backend (`/v1/web/scrape`, `/v1/web/search`,
   `/v1/extract`).
4. ⏳ **SDKs** — Python (PyPI) + npm libraries. Spec at `/docs/features`, driven
   by `frontend/lib/apiSpec.js`. NOT started.

Backend direction changed from pure AWS-serverless to **FastAPI + LangGraph
agents** (user's diagrams). AWS serverless is now the *deployment target* for
scale, not the app framework.

## Tech stack & conventions

- **Next.js 14.2.35** (App Router), **JavaScript not TypeScript**, **Tailwind CSS 3**.
- **Firebase Auth** (email/password + Google) for auth & sessions.
- Charts are **dependency-free SVG/CSS** (no chart library).
- Brand color: `brand` (blue #2563eb) + `ink` (near-black) in `tailwind.config.js`.
- Reusable CSS classes in `globals.css`: `.btn-dark/.btn-light/.btn-brand`,
  `.chip`, `.card`, `.container-x`, `.grid-backdrop`.
- Path alias `@/` → project root (frontend).
- Fonts: Inter + JetBrains Mono via Google Fonts.

## Frontend structure

```
frontend/
├── app/
│   ├── layout.js                 # root; wraps <AuthProvider>
│   ├── page.js                   # landing (Navbar, Hero, Metrics, WebData,
│   │                             #   BusinessValue, AgenticSetup, ApiShowcase,
│   │                             #   UseCases, Platform, Steps, Faq, CtaBand, Footer)
│   ├── pricing/                  # pricing tiers
│   ├── login, signup, forgot-password, reset-password/   # Firebase auth pages
│   ├── terms, privacy/           # legal (templated, needs counsel review)
│   ├── docs/                     # docs site (own header + sidebar layout)
│   │   ├── page.js               # Introduction
│   │   ├── quickstart, authentication, pricing-model, errors, features/
│   │   ├── sdks/javascript, sdks/python/
│   │   └── api/[endpoint]/       # dynamic API reference from lib/apiSpec.js
│   └── dashboard/                # guarded by <RequireAuth>
│       ├── layout.js             # Sidebar + RequireAuth
│       ├── page.js               # Overview (stat cards + SVG charts)
│       ├── data-apis, workflows, monitors, batches, logo-link/
│       └── cost, api-keys, usage, team/
├── components/
│   ├── Logo.js
│   ├── landing/  dashboard/  docs/  auth/  legal/
├── lib/
│   ├── apiSpec.js                # SINGLE SOURCE OF TRUTH for API (docs + future SDKs)
│   ├── docsNav.js                # docs sidebar nav
│   ├── firebase.js               # Firebase init (env-driven, safe when unset)
│   └── authErrors.js             # friendly Firebase error messages
├── .env.local                    # Firebase creds (real; gitignored) — CONFIGURED
└── .env.local.example            # template
```

## Auth (Firebase)

- Project: **scrape-flow-14f33**. Creds are in `frontend/.env.local`
  (as `NEXT_PUBLIC_FIREBASE_*`). Web API keys are safe to ship client-side.
- `components/auth/AuthProvider.js` — context, `onAuthStateChanged`, local
  persistence (sessions survive reloads). Hook: `useAuth()` → `{user, loading, configured, logout}`.
- `components/auth/RequireAuth.js` — guards `/dashboard`; redirects to
  `/login?next=...`. **Bypasses guard when Firebase not configured** (preview mode).
- Sidebar shows real user name + logout button.
- **Action needed in Firebase console**: enable **Email/Password** and **Google**
  sign-in providers (Authentication → Sign-in method). localhost is authorized by default.
- Reset flow uses Firebase email action link (`oobCode` on `/reset-password`).

## Backend (FastAPI + LangGraph) — BUILT

Location `backend/`. Multi-agent pipeline per the user's diagrams:
`URL → FastAPI → scrape (python) → supervisor → [research] → structure → JEV judge → output`.

- **Agents** (`backend/app/agents/`): `supervisor` (plans industry + target
  fields), `research` + `structure` (child agents), `judge` (JEV — typesafe.ai
  style: State + Questions of type Score/Choice/Noul; loops back to structure if
  overall score < `JUDGE_PASS_SCORE`). Graph in `graph.py`.
- **LLM**: `app/llm.py` factory — Anthropic (default) or OpenAI, env-driven.
- **Observability**: Langfuse configured (US host). Keys in `backend/.env` as
  `LANGFUSE_PUBLIC_KEY` / `LANGFUSE_SECRET_KEY` / `LANGFUSE_HOST=https://us.cloud.langfuse.com`
  (note: our var is `LANGFUSE_HOST`, not `LANGFUSE_BASE_URL`). The handler is
  passed in `run_pipeline` (graph.py) and `stream.py`, propagated to every LLM
  call via the node `config`, traces named `scrapeflow-pipeline` (tags +
  url metadata), and `flush()`ed after each run.
- **Scraper**: `app/services/scraper.py` (httpx + trafilatura + bs4).
- **Endpoints**: `GET /health`, `GET /v1/config`, `POST /v1/web/scrape` (no LLM),
  `POST /v1/web/search` (URL→pipeline), `POST /v1/web/search/stream` (SSE, live
  per-step), `POST /v1/extract` (URL→pipeline), `GET /docs` (Swagger).
- **Streaming**: `search/stream` (`app/api/stream.py`) emits an SSE event per
  graph node so the UI shows a live timeline with spinners. Frontend:
  `lib/scrapeflowClient.js` `streamSearch()` + `components/dashboard/PipelineTimeline.js`.
- **Tokens + ₹ cost**: `app/agents/tracker.py` (TokenTracker callback) sums
  input/output/cached tokens and computes USD + INR (`USD_TO_INR`, gpt-4o-mini
  pricing incl. cached-input discount). Shown live in the playground.
- **schema.org typing**: `app/agents/schemas_org.py` catalog (Organization,
  Person, NewsArticle, Article, WebPage, WebSite, Product, Event, Place, Thing).
  Supervisor picks a `schema_type`; structure agent returns JSON-LD (`@context`/
  `@type` + typed properties + optional `entities[]` for hub pages) — compact
  typed output, never bare URL lists. Judge scores `schema_conformance`.
- LLM is **openai / gpt-4o-mini** (set in `backend/.env`); system prompts are
  static constants (OpenAI auto prompt-caching friendly).

### Run the backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
cp .env.example .env       # add ANTHROPIC_API_KEY + Langfuse keys
.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000
```
Background start used here: `(./.venv/Scripts/python.exe -m uvicorn app.main:app --port 8000 > /tmp/sf-backend.log 2>&1 &)`.
Deps already installed in `backend/.venv`. **`/v1/web/scrape` works with no keys;**
`/search` + `/extract` return 503 until an LLM key is in `backend/.env`.

### Frontend ↔ backend
- `frontend/.env.local` → `NEXT_PUBLIC_SCRAPEFLOW_API_URL=http://localhost:8000`.
- `frontend/lib/scrapeflowClient.js` — `checkHealth/scrape/search/extract`.
- Dashboard **Data APIs** playground calls these live (shows Backend connected/offline).

## npm SDK (BUILT) — `sdk/scrapeflow-js`

**Usage shown in-app**: API Keys page has a "Use your key with the SDK" card —
`npm install scrapeflow` + a code sample pre-filled with the just-created key and
the live `baseUrl` (from `NEXT_PUBLIC_SCRAPEFLOW_API_URL`), copy buttons on both.

**Firebase email**: signup calls `sendEmailVerification` (Firebase sends via its
Auth templates — no SMTP needed; customizable in console → Authentication →
Templates). Profile page has a "Send verification email" button for unverified
password users. Password reset already uses `sendPasswordResetEmail`.

Publishable package `scrapeflow`. ESM, typed (`src/index.d.ts`), zero deps.
`new ScrapeFlow({apiKey, baseUrl})` → `health()`, `config()`, `web.scrape()`,
`web.search()`, `extract()`, `web.searchStream(params, onEvent)`; retries 429/5xx;
`ScrapeFlowError`/`RateLimitError`. Smoke test: `node test/smoke.mjs` (verified
against local backend). Python SDK still TODO.

## API keys: projects + RBAC + usage (BUILT)

- `createApiKey(uid, {name, project, env, scopes})` — scopes = `API_SCOPES`
  (`scrape, search, extract, read_usage, admin`) act as ACLs. Stored with
  `requestCount`, `lastUsedAt`.
- `recordKeyUsage(uid, keyId, rec)` increments count + logs to `users/{uid}/keyUsage`;
  `getKeyUsage(uid, keyId)` reads it. (Backend authorizer that validates keys +
  increments usage is the remaining server-side piece.)
- API Keys page shows project/env, scope chips, request count, last used, revoke/delete.

## Team access (BUILT)

- `users/{uid}/team/{memberId}` = {email, role, status, invitedAt}. Roles
  `TEAM_ROLES` = `admin, editor, viewer`. `inviteMember/listMembers/
  updateMemberRole/removeMember`. Team page: invite by email+role, list, change
  role, remove; owner shown implicitly.

## Google Sheets export (SCAFFOLDED — needs creds)

- Backend `/v1/sheets/export` (`app/api/sheets.py` + `services/sheets.py`, lazy
  `gspread`). Config: `GOOGLE_SERVICE_ACCOUNT_JSON` (path or raw), optional
  `GOOGLE_DEFAULT_SHEET_ID`. `/v1/config` reports `sheets_configured`.
- Workflows "Export to Google Sheets" calls the API when `sheets_configured`,
  else falls back to TSV-copy + sheets.new. **To enable: `pip install gspread
  google-auth`, add service-account JSON, share the sheet with its client_email.**

## Firestore data model (BUILT)

```
users/{uid}                 ← profile: email, displayName, provider, plan, credits, creditsUsed, createdAt, lastLoginAt
  ├─ apiKeys/{keyId}        ← {name, project, env, scopes[], prefix, key, requestCount, lastUsedAt, revoked}
  ├─ keyUsage/{recordId}    ← per-key request log {keyId, endpoint, url, credits, status}
  ├─ usage/{recordId}       ← {endpoint, url, credits, totalTokens, costInr, costUsd, latencyMs, createdAt}
  ├─ team/{memberId}        ← {email, role (admin|editor|viewer), status, invitedAt}
  └─ data/{recordId}        ← saved extraction results
```
- `frontend/lib/firebase.js` exports `db` (getFirestore). Data layer in
  `frontend/lib/userStore.js`: `ensureUserProfile`, `getUserProfile`,
  `createApiKey/listApiKeys/revokeApiKey/deleteApiKey`, `logUsage/getRecentUsage`,
  `saveResult`.
- `ensureUserProfile(user)` runs from `AuthProvider` on every sign-in → creates
  `users/{uid}` with 2,000 free credits on first login (collections auto-create
  on first write).
- **API Keys page** (`/dashboard/api-keys`) creates/reveals/revokes real keys in
  Firestore. Keys are generated client-side and stored in the owner-only doc —
  **production TODO: generate + hash server-side.**
- **Usage logging**: the Data APIs playground calls `logUsage` after each live
  run (decrements `credits`, appends to `usage`).
- **Security rules**: `firestore.rules` at repo root — owner-only access to
  `users/{uid}` and subcollections. **User must publish these in the Firebase
  console (Firestore → Rules).**

## Dashboard — REAL data (dummy removed)

All dashboard pages now read live Firestore data or show clean empty states — no
mock data:
- **Overview** (`app/dashboard/page.js`): real credits (profile), credits used,
  total ₹ spend, avg latency, recent-runs table.
- **Usage** (`usage/page.js`): the monitoring/request log — per-run time,
  endpoint, URL, credits, tokens, ₹ cost, latency (from `usage` subcollection).
- **Cost & Budgets** (`cost/page.js`): real spend totals + spend-by-endpoint;
  budget cap slider persists in localStorage.
- **Workflows** (`workflows/page.js`): **dynamic runner** — URL (+question/
  industry) → `streamSearch` live timeline → JSON-LD → **Download CSV** /
  **Export to Google Sheets** (copies TSV + opens sheets.new) → **saved to
  Firestore** (`data` subcollection) + usage logged with cost + latency.
  `lib/csv.js` builds CSV/TSV (entities[] → table, else key/value).
- **Monitors / Batches**: clean "coming soon" empty states.
- **Team**: shows the real signed-in user as Owner.
- **Sidebar**: credit pill reads real `profile.credits` (green/orange by level).
- `RequireAuth` is **strict** — no bypass; redirects to `/login` when signed out,
  shows a config error if Firebase is missing. Sessions persist (point confirmed).
- Firestore reads (`getUserProfile/getRecentUsage/listApiKeys/getUsageStats`) are
  try/caught so pages degrade gracefully if rules aren't published yet.
- Backend stream now emits `step_ms` per node + `latency_ms` total + `research_notes`
  + `attempts`; usage log stores `latencyMs`. Google Sheets = TSV-to-clipboard +
  sheets.new (full Sheets API OAuth is a TODO).
- **Agent state handoffs** (`components/dashboard/AgentHandoffs.js`) — shown in
  Workflows + Data APIs: Supervisor plan (schema_type/industry/target_fields/
  needs_research) → Research (notes/skipped) → Structure (@type, field+entity
  count) → JEV (overall + per-dimension scores, verdict, retry attempts). So you
  can see the LangGraph state flow is healthy.
- **CopyButton** (`components/dashboard/CopyButton.js`) on every JSON panel
  (structured data + scrape response).

## Firebase / auth notes (updated)

- Creds live in `firebase.md`; current `frontend/.env.local` uses appId
  `...:web:55b0a79c8ad27bfb37a40b`, measurementId `G-HLGHKMX7XQ`. **Re-check
  `firebase.md` each session — the user rotates these.**
- Firebase is configured, so `RequireAuth` **enforces** login — `/dashboard`
  redirects to `/login?next=...`. Do not re-enable direct dashboard access.
- Profile page at `/dashboard/profile` (edit display name, provider, logout);
  sidebar avatar links to it. Sessions persist (Firebase local persistence).
- **User must enable Email/Password + Google providers in the Firebase console**
  for sign-in to actually work.

## Pricing (current — cheap & high-credit)

| Tier | Price | Credits/mo | Overage /1k | Rate |
|------|-------|-----------|-------------|------|
| Free | $0 | 2,000 | none | 30/min |
| Developer | $9 | 25,000 | $0.70 | 60/min |
| Pro | $39 | 250,000 | $0.45 | 250/min |
| Growth | $129 | 1,000,000 | $0.30 | 600/min |
| Scale / Enterprise | custom | — | — | — |

~78–86% cheaper per credit than Context.dev. Messaging says **"up to 80% cheaper."**
Keep these in sync across: `app/pricing/page.js`, `components/docs/CostCalculator.js`
(SCRAPEFLOW array), and `app/docs/pricing-model/page.js` (comparison table).

## Cost model (real unit economics)

Per-scrape AWS on-demand ≈ **$0.0000966 infra** (API GW + router Lambda + SNS +
SQS + scraper Lambda 1.5GB/3.5s + DynamoDB + S3 + egress). Proxy is the big
variable: direct ~$0, datacenter ~$0.00073, residential ~$0.0044. Live
calculator at `/docs/pricing-model` (`components/docs/CostCalculator.js`). Full
table also in `backend/README.md`.

## Credit costs per operation

scrape 1 (+1/extra format), map 1, search 2, brand 2, crawl 1/page,
batch 1/URL, monitor 1/check, answers 5. Only successful (2xx) responses billed.

## Run / build

**Ports (uncommon, to avoid clashes on the shared server):** backend **8421**
(`backend/.env` → `PORT`), frontend **3791** (`frontend/.env.local` →
`FRONTEND_PORT`). **Same-origin proxy (prod HTTPS):** the frontend calls the relative path
**`/sf-api`** (`lib/scrapeflowClient.js`), and `next.config.mjs` rewrites
`/sf-api/*` → `SCRAPEFLOW_API_PROXY_TARGET` (default `http://localhost:8421`).
So the browser only ever hits the site's own HTTPS origin — **no `:8421` in the
URL, no mixed-content** (the earlier bug: building `https://host:8421` failed
because the backend speaks plain HTTP). SSE streaming passes through the rewrite
fine (verified). Override with `NEXT_PUBLIC_SCRAPEFLOW_API_URL` to hit the backend
directly (e.g. an api subdomain). `NEXT_PUBLIC_*` bake in at build time, so
`run.sh` builds AFTER writing `.env.local`. CORS is `*` in `backend/.env` (and
irrelevant for the proxy path, since the Next server calls the backend
server-side). **The reverse proxy fronting the site must forward ALL paths
(incl. `/sf-api`) to the Next server.**

**One-command run (prefers `screen`):**
```bash
bash start.sh         # sets up + builds + runs both; detached screen sessions
# screen -ls / screen -r sf-backend / screen -r sf-frontend  (detach: Ctrl+A D)
```
Scripts: `backend/run.sh` (python3→venv→pip→uvicorn :8421), `frontend/run.sh`
(npm install→build→`next start` :3791). Linux: needs `python3-venv`, Node 18+,
and `screen` (falls back to background if absent).

```bash
cd frontend
npm install
npm run dev      # dev on default 3000 (my Windows verification)
npm run build    # verify before shipping
```

- Dev server started via Bash background: `(npm run dev > /tmp/sf-dev.log 2>&1 &)`.
- **GOTCHA:** running `npm run build` while `next dev` is running corrupts
  `.next` and dev throws "Cannot find module ./xxx.js". Fix: kill node
  (`taskkill //F //IM node.exe //T`), `rm -rf .next`, restart dev.
- Preview in-app browser via `mcp__Claude_Browser__preview_start` url
  `http://localhost:3000`.

## Known notes

- Next 14.2.35 has residual `npm audit` advisories (image-optim AVIF + bundled
  postcss) only fully fixed in Next 16 (breaking). We don't use image
  optimization. Deferred deliberately.
- `firebase.md`, `backend/.env`, and `frontend/.env.local` hold real
  credentials. A root `.gitignore` ignores all env files, `firebase.md`, service-
  account JSON, keys/certs, node_modules, .next, .venv, logs (keeps `*.example`).
  Not a git repo yet — `.gitignore` takes effect on `git init`.
- Legal pages are templates — flagged in-page as needing counsel review.

## What's next (when user asks)

- Add an **LLM key** to `backend/.env` to make `/search` + `/extract` run.
- Add **image/VLM context** extraction (diagram shows URL→Context: text+image).
- Add per-industry **child agents** and richer supervisor routing.
- Wire remaining dashboard mock data (Overview/Usage/Cost) to real backend.
- Generate the **Python + npm SDKs** from `lib/apiSpec.js` (`/docs/features` = spec).
- **Deploy** FastAPI to AWS (container/Lambda) with SQS/SNS for async batches.
