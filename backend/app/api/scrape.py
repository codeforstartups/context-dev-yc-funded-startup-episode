from fastapi import APIRouter, HTTPException

from ..schemas import ScrapeRequest, ScrapeResponse
from ..services.scraper import scrape

router = APIRouter(prefix="/v1/web", tags=["web"])


@router.post("/scrape", response_model=ScrapeResponse)
async def scrape_endpoint(req: ScrapeRequest):
    """Fetch a URL and return clean content. No LLM required."""
    result = await scrape(req.url)
    if result.error or result.status_code == 0:
        raise HTTPException(status_code=502, detail=result.error or "Fetch failed")

    data: dict = {
        "url": result.url,
        "metadata": {"title": result.title, "statusCode": result.status_code},
    }
    if req.formats.markdown:
        data["markdown"] = result.markdown
    if req.formats.html:
        data["html"] = result.html
    if req.formats.links:
        data["links"] = result.links

    credits = sum([req.formats.markdown, req.formats.html, req.formats.links]) or 1
    return ScrapeResponse(success=True, credits_used=credits, data=data)
