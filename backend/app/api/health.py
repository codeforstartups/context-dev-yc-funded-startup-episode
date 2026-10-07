from fastapi import APIRouter

from ..config import get_settings

router = APIRouter(tags=["system"])


@router.get("/health")
def health():
    return {"status": "ok", "service": "scrapeflow-backend"}


@router.get("/v1/config")
def config_status():
    """Non-secret view of what's wired up — handy for the dashboard/setup."""
    s = get_settings()
    return {
        "llm_provider": s.llm_provider,
        "llm_configured": s.llm_configured,
        "model": s.openai_model if s.llm_provider == "openai" else s.anthropic_model,
        "langfuse_configured": s.langfuse_configured,
        "sheets_configured": s.sheets_configured,
        "judge_pass_score": s.judge_pass_score,
        "max_judge_retries": s.max_judge_retries,
    }
