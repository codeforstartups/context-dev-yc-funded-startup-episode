"""Data-structuring agent (child of Supervisor).

Turns raw content + research notes into schema.org-typed JSON-LD. Produces a
primary typed object and, for hub/listing pages, a compact `entities` array of
typed items (e.g. NewsArticle cards) — never a bare list of URLs.
"""
from .state import GraphState
from .schemas_org import properties_for
from .utils import llm_json

SYSTEM = """You are the Data Structuring Agent in a multi-agent web-data pipeline.
Turn the raw web content (and any research notes) into clean, schema.org-typed
JSON-LD. Rules:
- Output a JSON object with "@context": "https://schema.org" and "@type" set to
  the planned schema_type, then the target properties as keys.
- Only use information supported by the content. Use null for missing values.
- Type values sensibly (numbers as numbers, dates as ISO strings, nested objects
  like offers/address/author as small objects).
- If the plan says list_entities is true, ALSO include an "entities" array of
  compact typed objects (each with its own "@type" = entity_type and a few key
  properties like name/headline, url, and one identifying field). Cap at 20.
- NEVER output a bare list of raw URLs as the result — always structure them into
  typed objects.
- Return ONLY the JSON object.
If feedback from a previous attempt is provided, fix those issues specifically."""


def structure_node(state: GraphState, config=None) -> GraphState:
    plan = state.get("plan", {})
    schema_type = plan.get("schema_type", "WebPage")
    target_fields = plan.get("target_fields") or properties_for(schema_type)
    raw = (state.get("raw_content") or "")[:9000]
    notes = state.get("research_notes") or "none"

    feedback = ""
    prev_eval = state.get("evaluation")
    if prev_eval and prev_eval.get("verdict") == "needs_improvement":
        feedback = (
            "\n\nPREVIOUS ATTEMPT FEEDBACK (address this):\n"
            + str(prev_eval.get("feedback", ""))
        )

    user = (
        f"schema_type: {schema_type}\n"
        f"target_fields (schema.org properties): {target_fields}\n"
        f"list_entities: {plan.get('list_entities')}\n"
        f"entity_type: {plan.get('entity_type')}\n"
        f"source_url: {state.get('url')}\n\n"
        f"RESEARCH NOTES:\n{notes}\n\n"
        f"RAW CONTENT (truncated):\n{raw}"
        f"{feedback}"
    )
    data = llm_json(SYSTEM, user, config)
    if not isinstance(data, dict):
        data = {"@context": "https://schema.org", "@type": schema_type, "value": data}
    data.setdefault("@context", "https://schema.org")
    data.setdefault("@type", schema_type)
    return {"structured_data": data}
