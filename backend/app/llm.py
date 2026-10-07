"""LLM factory + Langfuse observability wiring."""
from functools import lru_cache
from typing import Optional

from .config import get_settings


class LLMNotConfigured(RuntimeError):
    """Raised when an agent needs an LLM but no API key is present."""


@lru_cache
def get_llm(temperature: float = 0.0):
    """Return a LangChain chat model based on env config.

    Cached so all agents share one client. Raises LLMNotConfigured with a
    clear message if the relevant API key is missing.
    """
    s = get_settings()

    if s.llm_provider == "openai":
        if not s.openai_api_key:
            raise LLMNotConfigured(
                "OPENAI_API_KEY is not set. Add it to backend/.env."
            )
        from langchain_openai import ChatOpenAI

        return ChatOpenAI(
            model=s.openai_model,
            api_key=s.openai_api_key,
            temperature=temperature,
        )

    # default: anthropic
    if not s.anthropic_api_key:
        raise LLMNotConfigured(
            "ANTHROPIC_API_KEY is not set. Add it to backend/.env."
        )
    from langchain_anthropic import ChatAnthropic

    return ChatAnthropic(
        model=s.anthropic_model,
        api_key=s.anthropic_api_key,
        temperature=temperature,
        max_tokens=4096,
    )


def get_langfuse_handler() -> Optional[object]:
    """Return a Langfuse LangChain callback handler, or None if unconfigured."""
    s = get_settings()
    if not s.langfuse_configured:
        return None
    try:
        from langfuse.callback import CallbackHandler

        return CallbackHandler(
            public_key=s.langfuse_public_key,
            secret_key=s.langfuse_secret_key,
            host=s.langfuse_host,
        )
    except Exception:
        # Never let observability break the request path.
        return None
