"""Independent launch workflow: deterministic planning and optional LLM drafting."""
from datetime import date, timedelta
from typing import Literal
from pydantic import BaseModel, Field, field_validator

class Brief(BaseModel):
    brand: str = Field(min_length=1, max_length=80)
    product: str = Field(min_length=1, max_length=100)
    category: str = Field(min_length=1, max_length=100)
    audience: str = Field(min_length=1, max_length=160)
    facts: list[str] = Field(min_length=1, max_length=20)
    tone: str = Field(default="Minimal and direct", max_length=300)
    goal: Literal["Awareness", "Consideration", "Conversion"] = "Awareness"
    launch_date: date
    restricted_terms: list[str] = Field(default_factory=list, max_length=30)

    @field_validator("brand", "product", "category", "audience", "tone")
    @classmethod
    def nonblank(cls, value):
        if not value.strip():
            raise ValueError("Blank input")
        return value.strip()

    @field_validator("facts", "restricted_terms")
    @classmethod
    def bounded_items(cls, values):
        if any(not v.strip() or len(v) > 250 for v in values):
            raise ValueError("Each item must contain 1–250 characters")
        return [v.strip() for v in values]

class Content(BaseModel):
    website: str
    email: str
    pr: str
    social: str
    creative_brief: str

def draft(brief: Brief) -> Content:
    name = f"{brief.brand} {brief.product}"
    facts = "\n".join(f"- {fact}" for fact in brief.facts)
    return Content(
        website=f"Meet {name}. {brief.category} for {brief.audience}.\n{facts}",
        email=f"Subject: Introducing {brief.product}\nExplore {name} on {brief.launch_date}.\n{facts}",
        pr=f"DRAFT: {brief.brand} plans to introduce {brief.product} on {brief.launch_date}.\n{facts}\n[Confirm price, availability and press contact.]",
        social=f"Meet {brief.product}. Discover {brief.facts[0]}. Launch: {brief.launch_date}.",
        creative_brief=f"Objective: {brief.goal}\nAudience: {brief.audience}\nVoice: {brief.tone}\nApproved facts:\n{facts}\nAssets: hero, detail, storyboard. Human approval required."
    )

def plan(brief: Brief) -> list[dict]:
    stages = [(-28,"Approve brief"),(-21,"Approve visual direction"),(-14,"Draft content"),(-7,"Review and schedule"),(0,"Launch"),(7,"Review performance")]
    return [{"date": (brief.launch_date + timedelta(days=offset)).isoformat(), "task": task} for offset, task in stages]

def review(brief: Brief, content: Content) -> dict:
    text = "\n".join(content.model_dump().values()).casefold()
    found = [term for term in brief.restricted_terms if term.casefold() in text]
    return {"restricted_terms_found": found, "status": "needs_review", "human_review_required": True, "checks_pending": ["Factual claims", "Brand voice", "Asset rights", "Legal approval"]}

def package(brief: Brief, content: Content, mode: str) -> dict:
    return {"mode": mode, "content": content.model_dump(), "timeline": plan(brief), "review": review(brief, content)}
