"""URL fetching + clean content extraction (raw data for the agents)."""
from dataclasses import dataclass, field
from typing import Optional

import httpx

USER_AGENT = (
    "Mozilla/5.0 (compatible; ScrapeFlowBot/1.0; +https://scrapeflow.dev/bot)"
)


@dataclass
class ScrapeResult:
    url: str
    status_code: int
    title: Optional[str] = None
    markdown: str = ""
    html: str = ""
    links: list[str] = field(default_factory=list)
    error: Optional[str] = None


async def fetch_url(url: str, timeout: float = 30.0) -> tuple[int, str]:
    async with httpx.AsyncClient(
        follow_redirects=True,
        timeout=timeout,
        headers={"User-Agent": USER_AGENT},
    ) as client:
        resp = await client.get(url)
        return resp.status_code, resp.text


def _to_markdown(html: str, url: str) -> tuple[str, Optional[str], list[str]]:
    """Extract clean markdown + title + links from raw HTML."""
    title = None
    links: list[str] = []

    # Primary: trafilatura for main-content markdown.
    markdown = ""
    try:
        import trafilatura

        extracted = trafilatura.extract(
            html,
            output_format="markdown",
            include_links=True,
            with_metadata=False,
            favor_recall=True,
        )
        if extracted:
            markdown = extracted
    except Exception:
        pass

    # Title + links via BeautifulSoup (also markdown fallback).
    try:
        from bs4 import BeautifulSoup

        soup = BeautifulSoup(html, "html.parser")
        if soup.title and soup.title.string:
            title = soup.title.string.strip()
        seen = set()
        for a in soup.find_all("a", href=True):
            href = a["href"].strip()
            if href.startswith("http") and href not in seen:
                seen.add(href)
                links.append(href)
            if len(links) >= 200:
                break

        if not markdown:
            from markdownify import markdownify as md

            body = soup.body or soup
            markdown = md(str(body), heading_style="ATX").strip()
    except Exception:
        if not markdown:
            markdown = html

    return markdown, title, links


async def scrape(url: str) -> ScrapeResult:
    """Fetch a URL and return clean markdown + metadata."""
    try:
        status, html = await fetch_url(url)
    except Exception as e:  # network / DNS / timeout
        return ScrapeResult(url=url, status_code=0, error=str(e))

    markdown, title, links = _to_markdown(html, url)
    return ScrapeResult(
        url=url,
        status_code=status,
        title=title,
        markdown=markdown,
        html=html,
        links=links,
    )
