import json
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from engines.statement_engine import (
    get_all_statements,
    get_statements_by_entity,
    get_statements_by_status,
    get_statement_summary,
)

app = FastAPI(
    title="Civic Ledger API",
    description="Evidence-first public accountability platform for Charlotte civic records.",
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA_DIR = Path(__file__).parent / "data"


def load_json(filename: str):
    with open(DATA_DIR / filename, "r", encoding="utf-8") as f:
        return json.load(f)


# ── Health / root ────────────────────────────────────────────────────────────

@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "project": "Civic Ledger",
        "version": "0.2.0",
        "scope": "Charlotte politics MVP",
    }


@app.get("/")
def root():
    return {
        "message": "Civic Ledger API is running",
        "available_endpoints": [
            "/health",
            "/officials",
            "/daily-feed",
            "/statements",
            "/statements/summary",
        ],
    }


# ── Officials ────────────────────────────────────────────────────────────────

@app.get("/officials")
def get_officials():
    officials = load_json("officials.json")
    return {"count": len(officials), "officials": officials}


# ── Daily feed ───────────────────────────────────────────────────────────────

@app.get("/daily-feed")
def get_daily_feed(topic: Optional[str] = Query(default=None)):
    feed_items = load_json("daily_feed.json")

    if topic:
        feed_items = [i for i in feed_items if i.get("topic") == topic]

    return {
        "count": len(feed_items),
        "scope": "Charlotte, NC",
        "editorial_policy": "Evidence-first records only. No blame, scoring, or partisan labels.",
        "daily_feed": feed_items,
    }


# ── Statements ───────────────────────────────────────────────────────────────

@app.get("/statements")
def get_statements(
    entity_id: Optional[str] = Query(default=None),
    status:    Optional[str] = Query(default=None),
):
    """
    Return all tracked statements across all issues.
    Optional filters: ?entity_id=vi-lyles  or  ?status=pending
    Valid status values: pending | fulfilled | partial | unfulfilled
    """
    feed_items = load_json("daily_feed.json")

    if entity_id:
        results = get_statements_by_entity(feed_items, entity_id)
    elif status:
        valid = {"pending", "fulfilled", "partial", "unfulfilled"}
        if status not in valid:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid status '{status}'. Must be one of: {sorted(valid)}",
            )
        results = get_statements_by_status(feed_items, status)
    else:
        results = get_all_statements(feed_items)

    return {
        "count": len(results),
        "editorial_policy": "Evidence-first records only. No blame, scoring, or partisan labels.",
        "statements": results,
    }


@app.get("/statements/summary")
def get_statements_summary():
    """Return aggregate accountability counts across all tracked statements."""
    feed_items = load_json("daily_feed.json")
    summary = get_statement_summary(feed_items)
    return {
        "scope": "Charlotte, NC",
        "editorial_policy": "Evidence-first records only. No blame, scoring, or partisan labels.",
        **summary,
    }
