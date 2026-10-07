"""Shared state passed between LangGraph nodes.

Flow: scrape → supervisor → (research → structure) → judge → [loop | end]
"""
from typing import Any, Optional, TypedDict


class GraphState(TypedDict, total=False):
    # --- inputs ---
    url: str
    industry: Optional[str]          # optional hint; supervisor infers if absent
    instructions: Optional[str]      # freeform user intent

    # --- scrape stage ---
    raw_content: str                 # clean markdown fetched from the URL
    title: Optional[str]
    status_code: int

    # --- supervisor stage ---
    plan: dict[str, Any]             # {industry, target_fields, sub_agents, notes}

    # --- child agents ---
    research_notes: str              # research agent: supporting facts / context
    structured_data: dict[str, Any]  # structure agent: the industry-shaped output

    # --- judge (JEV) stage ---
    evaluation: dict[str, Any]       # {questions:[...], overall_score, verdict}
    attempts: int                    # quality-retry counter
    verdict: str                     # "accepted" | "needs_improvement"

    # --- misc ---
    error: Optional[str]
