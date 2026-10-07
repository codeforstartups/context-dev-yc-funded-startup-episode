"""JEV — the Judge & Evaluate node.

Modeled on typesafe.ai's evaluation paradigm: a STATE (the content to judge) is
evaluated against QUESTIONS of three types:
  - Score  : a 0-100 numeric judgment (accuracy, completeness, groundedness)
  - Choice : one option from a fixed set (here: overall verdict pass/fail)
  - Noul   : a nominal label the model assigns (here: severity of issues)

The node decides whether the data heading to the user is good enough. If not,
the graph loops back to the structuring agent with feedback.
"""
from ..config import get_settings
from .state import GraphState
from .utils import llm_json

SYSTEM = """You are JEV, the quality judge in a web-data pipeline.
You are given a STATE (the structured data produced for a user, plus the source
content and supporting facts). Evaluate the STATE by answering QUESTIONS.

Return ONLY JSON of this exact shape:
{
  "questions": [
    {"type": "score",  "name": "accuracy",           "score": <0-100>, "reason": "<short>"},
    {"type": "score",  "name": "completeness",       "score": <0-100>, "reason": "<short>"},
    {"type": "score",  "name": "groundedness",       "score": <0-100>, "reason": "<short>"},
    {"type": "score",  "name": "schema_conformance", "score": <0-100>, "reason": "<short>"},
    {"type": "choice", "name": "verdict",       "choice": "pass" | "fail", "options": ["pass","fail"]},
    {"type": "noul",   "name": "issue_severity","label": "none" | "minor" | "major"}
  ],
  "feedback": "<specific, actionable fixes if not perfect>"
}

Scoring guidance:
- accuracy: are values faithful to the source (no hallucinations)?
- completeness: are the target fields filled where the source supports them?
- groundedness: is every value traceable to the content?
- schema_conformance: does the data use the right schema.org @type, correct
  property names, and typed values (no bare URL lists)?
Be strict. Penalize invented data and off-schema output heavily."""


def _overall_score(questions: list[dict]) -> int:
    scores = [q.get("score", 0) for q in questions if q.get("type") == "score"]
    if not scores:
        return 0
    return round(sum(scores) / len(scores))


def judge_node(state: GraphState, config=None) -> GraphState:
    s = get_settings()
    plan = state.get("plan", {})

    # Build the STATE object being judged (typesafe.ai style).
    judged_state = {
        "source_url": state.get("url"),
        "industry": plan.get("industry"),
        "target_fields": plan.get("target_fields"),
        "structured_data": state.get("structured_data"),
        "supporting_facts": (state.get("research_notes") or "")[:2000],
        "source_excerpt": (state.get("raw_content") or "")[:3000],
    }

    result = llm_json(SYSTEM, f"STATE:\n{judged_state}", config)
    questions = result.get("questions", [])
    overall = _overall_score(questions)

    attempts = state.get("attempts", 0) + 1
    verdict = "accepted" if overall >= s.judge_pass_score else "needs_improvement"

    evaluation = {
        "questions": questions,
        "overall_score": overall,
        "pass_score": s.judge_pass_score,
        "verdict": verdict,
        "feedback": result.get("feedback", ""),
        "attempt": attempts,
    }
    return {"evaluation": evaluation, "attempts": attempts, "verdict": verdict}
