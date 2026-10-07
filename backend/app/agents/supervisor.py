"""Supervisor agent.

Takes the raw scraped data and produces a plan: which schema.org @type the
content maps to, the target properties to extract, whether research is needed,
and whether the page lists multiple entities (e.g. article cards on a homepage).
"""
from .state import GraphState
from .schemas_org import schema_catalog_text, properties_for, VALID_TYPES
from .utils import llm_json

SYSTEM = f"""You are the Supervisor Agent in a multi-agent web-data pipeline.
You receive raw web content (Markdown) scraped from a URL. Plan how child agents
should turn it into clean, schema.org-typed structured data — NOT a list of URLs.

Choose the single best primary schema.org @type from this catalog:
{schema_catalog_text()}

Return ONLY JSON with this shape:
{{
  "schema_type": "<one of: {', '.join(VALID_TYPES)}>",
  "industry": "<best-guess industry/domain, e.g. 'SaaS','News','E-commerce'>",
  "content_type": "<e.g. 'pricing page','news homepage','product','company profile'>",
  "target_fields": ["<schema.org property to extract>", "..."],
  "list_entities": <true|false>,
  "entity_type": "<schema.org @type of the listed items, or null>",
  "needs_research": <true|false>,
  "notes": "<one or two sentences guiding the child agents>"
}}

Guidance:
- target_fields MUST be schema.org property names for the chosen schema_type.
- Set list_entities true when the page is a hub/listing of many items (e.g. a
  news homepage lists NewsArticle items, a category page lists Product items);
  set entity_type accordingly.
- needs_research: true only when the page alone is insufficient."""


def supervisor_node(state: GraphState, config=None) -> GraphState:
    raw = (state.get("raw_content") or "")[:8000]
    industry_hint = state.get("industry") or "unknown"
    instructions = state.get("instructions") or "none"

    user = (
        f"Industry hint: {industry_hint}\n"
        f"User instructions: {instructions}\n\n"
        f"RAW CONTENT (truncated):\n{raw}"
    )
    plan = llm_json(SYSTEM, user, config)

    # Normalize / guard the schema type and target fields.
    schema_type = plan.get("schema_type")
    if schema_type not in VALID_TYPES:
        schema_type = "WebPage"
        plan["schema_type"] = schema_type
    if not plan.get("target_fields"):
        plan["target_fields"] = properties_for(schema_type)

    if state.get("industry"):
        plan["industry"] = state["industry"]

    return {"plan": plan}
