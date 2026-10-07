"""Token + cost tracking across all LLM calls in a graph run."""
from langchain_core.callbacks import BaseCallbackHandler

# USD per 1M tokens. Cached input is half price (OpenAI automatic prompt caching).
PRICES = {
    "gpt-4o-mini": {"input": 0.15, "cached_input": 0.075, "output": 0.60},
    "gpt-4o": {"input": 2.50, "cached_input": 1.25, "output": 10.00},
    # anthropic (approx, for reference)
    "claude-3-5-sonnet-latest": {"input": 3.00, "cached_input": 0.30, "output": 15.00},
}
DEFAULT_PRICE = {"input": 0.15, "cached_input": 0.075, "output": 0.60}


class TokenTracker(BaseCallbackHandler):
    def __init__(self, model: str = "gpt-4o-mini"):
        self.model = model
        self.input_tokens = 0
        self.output_tokens = 0
        self.total_tokens = 0
        self.cached_tokens = 0
        self.llm_calls = 0

    def on_llm_end(self, response, **kwargs):
        try:
            self.llm_calls += 1
            usage = None
            if getattr(response, "llm_output", None):
                usage = response.llm_output.get("token_usage") or response.llm_output.get(
                    "usage"
                )
            if usage:
                self.input_tokens += usage.get("prompt_tokens", 0)
                self.output_tokens += usage.get("completion_tokens", 0)
                self.total_tokens += usage.get("total_tokens", 0)
                details = usage.get("prompt_tokens_details") or {}
                if isinstance(details, dict):
                    self.cached_tokens += details.get("cached_tokens", 0)
                return
            # Fallback: usage_metadata on the generated messages.
            for gens in getattr(response, "generations", []):
                for gen in gens:
                    msg = getattr(gen, "message", None)
                    um = getattr(msg, "usage_metadata", None) if msg else None
                    if um:
                        self.input_tokens += um.get("input_tokens", 0)
                        self.output_tokens += um.get("output_tokens", 0)
                        self.total_tokens += um.get("total_tokens", 0)
                        idet = um.get("input_token_details") or {}
                        self.cached_tokens += idet.get("cache_read", 0)
        except Exception:
            pass

    def cost_usd(self) -> float:
        p = PRICES.get(self.model, DEFAULT_PRICE)
        non_cached = max(0, self.input_tokens - self.cached_tokens)
        return (
            non_cached / 1_000_000 * p["input"]
            + self.cached_tokens / 1_000_000 * p["cached_input"]
            + self.output_tokens / 1_000_000 * p["output"]
        )

    def summary(self, usd_to_inr: float = 83.0) -> dict:
        usd = self.cost_usd()
        return {
            "model": self.model,
            "llm_calls": self.llm_calls,
            "input_tokens": self.input_tokens,
            "output_tokens": self.output_tokens,
            "cached_tokens": self.cached_tokens,
            "total_tokens": self.total_tokens or (self.input_tokens + self.output_tokens),
            "cost_usd": round(usd, 6),
            "cost_inr": round(usd * usd_to_inr, 4),
        }
