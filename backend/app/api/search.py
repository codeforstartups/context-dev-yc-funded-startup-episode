from typing import Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from ..config import get_settings
from ..llm import LLMNotConfigured
from ..agents.graph import run_pipeline

router = APIRouter(prefix="/v1/web", tags=["web"])


class SearchRequest(BaseModel):
    url: str = Field(..., examples=["https://linear.app"])
    query: Optional[str] = Field(
        None, examples=["What does this product do and who is it for?"]
    )
    industry: Optional[str] = Field(None, examples=["SaaS"])


class SearchResponse(BaseModel):
    success: bool
    url: str
    query: Optional[str] = None
    credits_used: int
    plan: Optional[dict] = None
    structured_data: Optional[dict] = None
    evaluation: Optional[dict] = None
    error: Optional[str] = None


@router.post("/search", response_model=SearchResponse)
async def search_endpoint(req: SearchRequest):
    """Put in a URL, get back processed, judged structured context.

    Pipeline (per architecture): URL → FastAPI → Python extraction →
    LangChain/LangGraph agents → JEV judge → output.
    """
    s = get_settings()
    if not s.llm_configured:
        raise HTTPException(
            status_code=503,
            detail=(
                "LLM not configured. Add ANTHROPIC_API_KEY (or set "
                "LLM_PROVIDER=openai + OPENAI_API_KEY) to backend/.env."
            ),
        )

    try:
        final = await run_pipeline(
            url=req.url,
            industry=req.industry,
            instructions=req.query,
        )
    except LLMNotConfigured as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Pipeline error: {e}")

    if final.get("error"):
        return SearchResponse(
            success=False, url=req.url, query=req.query, credits_used=0,
            error=final["error"],
        )

    return SearchResponse(
        success=True,
        url=req.url,
        query=req.query,
        credits_used=6,
        plan=final.get("plan"),
        structured_data=final.get("structured_data"),
        evaluation=final.get("evaluation"),
    )
