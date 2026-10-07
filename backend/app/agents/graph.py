"""LangGraph orchestration.

  START → scrape → supervisor → [research?] → structure → judge → [loop|END]

The supervisor plans; child agents (research, structure) execute; JEV judges and
can send the work back to the structuring agent for one or more retries.
"""
from functools import lru_cache
from typing import Any

from langgraph.graph import StateGraph, START, END

from ..config import get_settings
from ..llm import get_langfuse_handler
from ..services.scraper import scrape
from .state import GraphState
from .supervisor import supervisor_node
from .research import research_node
from .structure import structure_node
from .judge import judge_node


async def scrape_node(state: GraphState) -> GraphState:
    res = await scrape(state["url"])
    if res.error or res.status_code == 0:
        return {"error": f"Fetch failed: {res.error}", "status_code": res.status_code}
    if res.status_code >= 400 or not res.markdown.strip():
        return {
            "error": f"No usable content (HTTP {res.status_code}).",
            "status_code": res.status_code,
        }
    return {
        "raw_content": res.markdown,
        "title": res.title,
        "status_code": res.status_code,
    }


def route_after_scrape(state: GraphState) -> str:
    return "supervisor" if not state.get("error") else END


def route_after_supervisor(state: GraphState) -> str:
    plan = state.get("plan", {})
    return "research" if plan.get("needs_research") else "structure"


def route_after_judge(state: GraphState) -> str:
    s = get_settings()
    if (
        state.get("verdict") == "needs_improvement"
        and state.get("attempts", 0) <= s.max_judge_retries
    ):
        return "structure"
    return END


@lru_cache
def build_graph():
    g = StateGraph(GraphState)
    g.add_node("scrape", scrape_node)
    g.add_node("supervisor", supervisor_node)
    g.add_node("research", research_node)
    g.add_node("structure", structure_node)
    g.add_node("judge", judge_node)

    g.add_edge(START, "scrape")
    g.add_conditional_edges("scrape", route_after_scrape, ["supervisor", END])
    g.add_conditional_edges(
        "supervisor", route_after_supervisor, ["research", "structure"]
    )
    g.add_edge("research", "structure")
    g.add_edge("structure", "judge")
    g.add_conditional_edges("judge", route_after_judge, ["structure", END])

    return g.compile()


async def run_pipeline(
    url: str,
    industry: str | None = None,
    instructions: str | None = None,
) -> dict[str, Any]:
    graph = build_graph()

    config: dict[str, Any] = {
        "run_name": "scrapeflow-pipeline",
        "metadata": {"langfuse_tags": ["scrapeflow", "pipeline"], "url": url},
    }
    handler = get_langfuse_handler()
    if handler:
        config["callbacks"] = [handler]

    initial: GraphState = {
        "url": url,
        "industry": industry,
        "instructions": instructions,
        "attempts": 0,
    }
    final = await graph.ainvoke(initial, config=config)
    if handler:
        try:
            handler.flush()
        except Exception:
            pass
    return final
