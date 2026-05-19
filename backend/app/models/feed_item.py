from pydantic import BaseModel
from typing import List, Optional
from enum import Enum


class StatementStatus(str, Enum):
    pending = "pending"
    fulfilled = "fulfilled"
    partial = "partial"
    unfulfilled = "unfulfilled"


class Statement(BaseModel):
    id: str
    date: str
    entity: str
    entity_id: str
    quote: str
    source_url: str
    source_name: str
    status: StatementStatus
    outcome_notes: str


class TimelineEvent(BaseModel):
    date: str
    event_type: str
    description: str


class Source(BaseModel):
    source_name: str
    source_url: str


class FeedItem(BaseModel):
    id: str
    issue_title: str
    location: str
    topic: str
    status: str
    summary: str
    entities: List[str]
    statements: Optional[List[Statement]] = []
    timeline: List[TimelineEvent]
    sources: List[Source]
