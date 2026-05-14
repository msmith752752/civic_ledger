import json
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Civic Ledger API",
    description="Evidence-first public accountability dashboard for Charlotte civic records.",
    version="0.1.0",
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
    file_path = DATA_DIR / filename
    with open(file_path, "r", encoding="utf-8") as file:
        return json.load(file)


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "project": "Civic Ledger",
        "scope": "Charlotte politics MVP",
    }


@app.get("/")
def root():
    return {
        "message": "Civic Ledger API is running",
        "available_endpoints": ["/health", "/officials", "/daily-feed"],
    }


@app.get("/officials")
def get_officials():
    officials = load_json("officials.json")

    return {
        "count": len(officials),
        "officials": officials,
    }


@app.get("/daily-feed")
def get_daily_feed():
    feed_items = load_json("daily_feed.json")

    return {
        "count": len(feed_items),
        "scope": "Charlotte, NC",
        "editorial_policy": "Evidence-first records only. No blame, scoring, or partisan labels.",
        "daily_feed": feed_items,
    }