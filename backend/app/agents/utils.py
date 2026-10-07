"""Helpers for LLM nodes: robust JSON extraction from chat responses.

`config` (the RunnableConfig LangGraph passes to each node) is forwarded to
`invoke` so graph-level callbacks (token tracker, Langfuse) fire on every call.
"""
import json
import re
from typing import Any, Optional

from langchain_core.messages import HumanMessage, SystemMessage

from ..llm import get_llm


def _extract_json(text: str) -> Any:
    """Pull the first JSON object/array out of an LLM response."""
    text = text.strip()
    fence = re.search(r"```(?:json)?\s*(.*?)```", text, re.DOTALL)
    if fence:
        text = fence.group(1).strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        match = re.search(r"(\{.*\}|\[.*\])", text, re.DOTALL)
        if match:
            try:
                return json.loads(match.group(1))
            except json.JSONDecodeError:
                pass
    raise ValueError(f"Could not parse JSON from LLM output: {text[:400]}")


def llm_text(
    system: str,
    user: str,
    config: Optional[dict] = None,
    temperature: float = 0.0,
) -> str:
    llm = get_llm(temperature=temperature)
    resp = llm.invoke(
        [SystemMessage(content=system), HumanMessage(content=user)],
        config=config,
    )
    return resp.content if isinstance(resp.content, str) else str(resp.content)


def llm_json(
    system: str,
    user: str,
    config: Optional[dict] = None,
    temperature: float = 0.0,
) -> Any:
    return _extract_json(llm_text(system, user, config, temperature))
