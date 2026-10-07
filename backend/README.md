# ScrapeFlow — Backend

FastAPI + **LangChain / LangGraph** multi-agent backend. Scrapes a URL, then a
supervisor agent orchestrates child agents to turn raw content into clean,
industry-shaped structured data — with a **JEV judge** that scores quality before
anything reaches the user. Observability via **Langfuse**.

## Agent architecture

```
                         FastAPI  (/v1/extract)
                              │
                        LangGraph graph
                              │
   START → scrape ──► supervisor ──► [research?] ──► structure ──► judge (JEV)
                        (plan)        (child)          (child)      │
                                                                    ├─ accepted ──► END
                                                                    └─ needs_improvement ─┐
                                                                        (loop back to structure)
```

- **scrape** — fetch URL → clean Markdown (`services/scraper.py`, no LLM needed).
- **supervisor** (`agents/supervisor.py`) — reads raw data, infers industry &
  content type, picks target fields, decides if research is needed.
- **research** (`agents/research.py`) — child agent; gathers supporting facts for
  the target fields (runs only when the supervisor asks for it).
- **structure** (`agents/structure.py`) — child agent; produces the final
  industry-shaped JSON; on a retry it addresses the judge's feedback.
- **judge / JEV** (`agents/judge.py`) — modeled on [typesafe.ai](https://docs.typesafe.ai/concepts/state):
  a **State** (the structured data + facts + source) evaluated against
  **Questions** of type **Score** (accuracy, completeness, groundedness),
  **Choice** (pass/fail), and **Noul** (issue severity). Below `JUDGE_PASS_SCORE`
  it loops back to the structuring agent (up to `MAX_JUDGE_RETRIES`).

Child agents are extensible per industry — add new structuring/research agents
and route to them from the supervisor.

## Endpoints

| Method | Path | Notes |
| ------ | ---- | ----- |
| GET | `/health` | Liveness. |
| GET | `/v1/config` | Non-secret view of what's configured (LLM, Langfuse). |
| POST | `/v1/web/scrape` | Fetch a URL → Markdown/HTML/links. **No LLM required.** |
| POST | `/v1/extract` | Full agent pipeline → structured data + judge evaluation. |
| GET | `/docs` | Auto OpenAPI docs (Swagger UI). |

## Run it

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows (PowerShell: .venv\Scripts\Activate.ps1)
pip install -r requirements.txt

cp .env.example .env            # then fill in keys
uvicorn app.main:app --reload --port 8000
```

Open http://localhost:8000/docs

## Configuration (`.env`)

- **LLM**: `LLM_PROVIDER=anthropic` (default) with `ANTHROPIC_API_KEY`, or
  `LLM_PROVIDER=openai` with `OPENAI_API_KEY`.
- **Langfuse**: set `LANGFUSE_PUBLIC_KEY` + `LANGFUSE_SECRET_KEY` (+ `LANGFUSE_HOST`)
  and tracing turns on automatically.
- **Quality gate**: `JUDGE_PASS_SCORE` (default 70), `MAX_JUDGE_RETRIES` (default 1).
- **CORS**: `CORS_ORIGINS` (defaults to the Next.js dev origin).

`/v1/web/scrape` works with **no keys**. `/v1/extract` needs an LLM key.

## Layout

```
backend/
├── app/
│   ├── main.py            # FastAPI app + CORS + routers
│   ├── config.py          # env settings (pydantic-settings)
│   ├── llm.py             # LLM factory (Anthropic/OpenAI) + Langfuse handler
│   ├── schemas.py         # request/response models
│   ├── api/               # health, scrape, extract routes
│   ├── agents/            # state, supervisor, research, structure, judge, graph
│   └── services/scraper.py
└── requirements.txt
```

## Production deployment (target)

The FastAPI app is container/Lambda-ready. For scale, front it with API Gateway,
run async jobs (batches/crawls) through **SNS → SQS fan-out** to worker Lambdas,
and persist jobs/usage/credits in **DynamoDB** — see the unit-economics table
below.

## Unit economics (cost targets)

Per-scrape AWS on-demand cost (us-east-1), the basis for pricing:

| Component                          | Cost per scrape |
| ---------------------------------- | --------------- |
| API Gateway (HTTP API)             | $0.0000010      |
| Router Lambda (128 MB, 80 ms)      | $0.0000004      |
| SNS publish                        | $0.0000005      |
| SQS (send + receive + delete)      | $0.0000012      |
| Scraper Lambda (1.5 GB, 3.5 s)     | $0.0000877      |
| DynamoDB write (on-demand)         | $0.0000013      |
| S3 (screenshot PUT + storage)      | $0.0000050      |
| Egress (~50 KB result)             | $0.0000045      |
| **Infra subtotal (excl. proxy)**   | **~$0.0000966** |

Proxy bandwidth is the dominant variable: direct ≈ $0, datacenter ≈ $0.00073,
residential ≈ $0.0044 per scrape (≈1.5 MB page). LLM tokens add cost on
`/v1/extract` — keep prompts tight and cache where possible.

Retail per-credit: Developer $0.00036 · Pro $0.00016 · Growth $0.00013 — all
below Context.dev. Full breakdown and live calculator at `/docs/pricing-model`.
