"""Server-Sent Events stream of the agent pipeline, step by step.

Emits one event as each LangGraph node completes, plus live token/cost totals,
so the frontend can render a timeline with spinners.
"""
import json
import time
from typing import Optional

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from ..config import get_settings
from ..llm import get_langfuse_handler
from ..agents.graph import build_graph
from ..agents.tracker import TokenTracker

router = APIRouter(prefix="/v1/web", tags=["web"])

# Friendly labels for each graph node.
STEP_LABELS = {
    "scrape": "HTML extracted",
    "supervisor": "Supervisor agent planned",
    "research": "Research agent gathered facts",
    "structure": "Structured data generated",
    "judge": "JEV judge scored the output",
}


class StreamRequest(BaseModel):
    url: str = Field(..., examples=["https://www.hindustantimes.com/"])
    query: Optional[str] = None
    industry: Optional[str] = None


def _detail(node: str, update: dict) -> str:
    try:
        if node == "scrape":
            n = len(update.get("raw_content") or "")
            return f"{n:,} chars · {update.get('title') or 'untitled'}"
        if node == "supervisor":
            p = update.get("plan", {})
            return f"industry: {p.get('industry')} · {p.get('content_type')}"
        if node == "research":
            return f"{len(update.get('research_notes') or '')} chars of notes"
        if node == "structure":
            data = update.get("structured_data") or {}
            return f"{len(data)} fields extracted"
        if node == "judge":
            ev = update.get("evaluation", {})
            return f"score {ev.get('overall_score')} · {ev.get('verdict')}"
    except Exception:
        pass
    return ""


def _sse(event: dict) -> str:
    return f"data: {json.dumps(event)}\n\n"


@router.post("/search/stream")
async def search_stream(req: StreamRequest):
    s = get_settings()
    if not s.llm_configured:
        raise HTTPException(
            status_code=503,
            detail="LLM not configured. Add OPENAI_API_KEY to backend/.env.",
        )

    model = s.openai_model if s.llm_provider == "openai" else s.anthropic_model

    async def generator():
        tracker = TokenTracker(model=model)
        config = {
            "callbacks": [tracker],
            "run_name": "scrapeflow-pipeline",
            "metadata": {"langfuse_tags": ["scrapeflow", "stream"], "url": req.url},
        }
        handler = get_langfuse_handler()
        if handler:
            config["callbacks"].append(handler)

        initial = {
            "url": req.url,
            "industry": req.industry,
            "instructions": req.query,
            "attempts": 0,
        }

        t0 = time.perf_counter()
        last = t0

        def elapsed_ms() -> int:
            return int((time.perf_counter() - t0) * 1000)

        yield _sse({"type": "start", "url": req.url})

        final_state: dict = {}
        try:
            graph = build_graph()
            async for chunk in graph.astream(
                initial, config=config, stream_mode="updates"
            ):
                for node, update in chunk.items():
                    if not isinstance(update, dict):
                        continue
                    final_state.update(update)

                    now = time.perf_counter()
                    step_ms = int((now - last) * 1000)
                    last = now

                    yield _sse(
                        {
                            "type": "step",
                            "node": node,
                            "label": STEP_LABELS.get(node, node),
                            "status": "error" if update.get("error") else "done",
                            "detail": update.get("error") or _detail(node, update),
                            "step_ms": step_ms,
                            "elapsed_ms": elapsed_ms(),
                            "tokens": tracker.summary(s.usd_to_inr),
                        }
                    )

            notes = final_state.get("research_notes") or ""
            yield _sse(
                {
                    "type": "done",
                    "url": req.url,
                    "error": final_state.get("error"),
                    "plan": final_state.get("plan"),
                    "research_notes": notes[:800],
                    "attempts": final_state.get("attempts"),
                    "structured_data": final_state.get("structured_data"),
                    "evaluation": final_state.get("evaluation"),
                    "tokens": tracker.summary(s.usd_to_inr),
                    "latency_ms": elapsed_ms(),
                    "credits_used": 6,
                }
            )
        except Exception as e:
            yield _sse({"type": "error", "message": str(e)})
        finally:
            if handler:
                try:
                    handler.flush()
                except Exception:
                    pass

    return StreamingResponse(
        generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
