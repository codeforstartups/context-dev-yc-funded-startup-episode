from typing import Any, Optional
from pydantic import BaseModel, Field


class ScrapeFormats(BaseModel):
    markdown: bool = True
    html: bool = False
    links: bool = False


class ScrapeRequest(BaseModel):
    url: str = Field(..., examples=["https://linear.app"])
    formats: ScrapeFormats = ScrapeFormats()


class ScrapeResponse(BaseModel):
    success: bool
    credits_used: int
    data: dict[str, Any]


class ExtractRequest(BaseModel):
    url: str = Field(..., examples=["https://linear.app"])
    industry: Optional[str] = Field(None, examples=["SaaS"])
    instructions: Optional[str] = Field(
        None, examples=["Extract pricing tiers and key features"]
    )


class ExtractResponse(BaseModel):
    success: bool
    url: str
    credits_used: int
    plan: Optional[dict[str, Any]] = None
    structured_data: Optional[dict[str, Any]] = None
    evaluation: Optional[dict[str, Any]] = None
    error: Optional[str] = None


class ErrorResponse(BaseModel):
    success: bool = False
    error: dict[str, Any]
