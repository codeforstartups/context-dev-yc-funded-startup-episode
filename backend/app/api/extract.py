from fastapi import APIRouter, HTTPException

from ..config import get_settings
from ..llm import LLMNotConfigured
from ..agents.graph import run_pipeline
from ..schemas import ExtractRequest, ExtractResponse

router = APIRouter(prefix="/v1", tags=["agents"])


@router.post("/extract", response_model=ExtractResponse)
async def extract_endpoint(req: ExtractRequest):
    """Run the full agent pipeline: scrape → supervisor → child agents → JEV judge.

    Returns industry-shaped structured data plus the judge's quality evaluation.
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
            instructions=req.instructions,
        )
    except LLMNotConfigured as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:  # surface graph errors cleanly
        raise HTTPException(status_code=500, detail=f"Pipeline error: {e}")

    if final.get("error"):
        return ExtractResponse(
            success=False, url=req.url, credits_used=0, error=final["error"]
        )

    # Credits: 1 scrape + 5 for the agent/answer pipeline (see credit model).
    return ExtractResponse(
        success=True,
        url=req.url,
        credits_used=6,
        plan=final.get("plan"),
        structured_data=final.get("structured_data"),
        evaluation=final.get("evaluation"),
    )
