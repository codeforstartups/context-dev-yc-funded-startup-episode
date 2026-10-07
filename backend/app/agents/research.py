"""Research agent (child of Supervisor).

Reads the raw content through the lens of the planned industry and pulls out
the supporting facts / context the structuring agent will need. Runs only when
the supervisor sets needs_research=true (see graph routing).
"""
from .state import GraphState
from .utils import llm_text

SYSTEM = """You are the Research Agent in a multi-agent web-data pipeline.
Given raw web content and a plan, extract the key supporting facts relevant to
the target fields. Be concise and factual — bullet points of evidence found in
the content. Do not invent facts. If the content lacks something, say so."""


def research_node(state: GraphState, config=None) -> GraphState:
    plan = state.get("plan", {})
    raw = (state.get("raw_content") or "")[:8000]

    user = (
        f"Industry: {plan.get('industry')}\n"
        f"Content type: {plan.get('content_type')}\n"
        f"Target fields: {plan.get('target_fields')}\n\n"
        f"RAW CONTENT (truncated):\n{raw}"
    )
    notes = llm_text(SYSTEM, user, config)
    return {"research_notes": notes}
