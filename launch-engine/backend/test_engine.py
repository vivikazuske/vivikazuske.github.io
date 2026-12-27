from datetime import date
import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from engine import Brief, draft, plan, package
from main import app

def sample(**changes):
    data = dict(brand="LUMORA", product="ONE", category="Lighting", audience="Apartment residents", facts=["Touch dimming"], launch_date=date(2027,3,15), restricted_terms=["best"])
    return Brief(**(data | changes))

def test_package():
    b=sample()
    p=package(b,draft(b),"template")
    assert len(p["content"]) == 5
    assert p["review"]["human_review_required"]
    assert p["timeline"][4]["date"] == "2027-03-15"

def test_dates_ordered():
    dates=[x["date"] for x in plan(sample())]
    assert dates == sorted(dates)

def test_restricted_term():
    b=sample(restricted_terms=["DIMMING"])
    assert package(b,draft(b),"template")["review"]["restricted_terms_found"] == ["DIMMING"]

def test_empty_facts_rejected():
    with pytest.raises(ValidationError):
        sample(facts=[])

def test_ai_requires_auth(monkeypatch):
    monkeypatch.delenv("LAUNCH_API_TOKEN", raising=False)
    assert TestClient(app).post("/api/launch?use_ai=true",json=sample().model_dump(mode="json")).status_code == 401

def test_api_template():
    response=TestClient(app).post("/api/launch",json=sample().model_dump(mode="json"))
    assert response.status_code == 200
    assert response.json()["mode"] == "template"
