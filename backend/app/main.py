from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .api import health, scrape, search, extract, stream, sheets

settings = get_settings()

app = FastAPI(
    title="ScrapeFlow API",
    description="Web data for AI agents — scrape + multi-agent extraction (LangGraph).",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(scrape.router)
app.include_router(search.router)
app.include_router(stream.router)
app.include_router(extract.router)
app.include_router(sheets.router)


@app.get("/")
def root():
    return {
        "service": "ScrapeFlow API",
        "docs": "/docs",
        "endpoints": [
            "/health",
            "/v1/config",
            "/v1/web/scrape",
            "/v1/web/search",
            "/v1/extract",
        ],
    }
