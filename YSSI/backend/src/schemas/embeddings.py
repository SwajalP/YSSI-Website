# src/schemas/embeddings.py
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class EventEmbeddingCreate(BaseModel):
    """
    Schema for creating event embeddings
    Why: Validates the data structure when storing tag embeddings
    """
    event_id: str = Field(..., description="Reference to the event")
    tag: str = Field(..., min_length=1, max_length=100, description="Original tag text")
    embedding: List[float] = Field(..., description="Vector embedding of the tag")
    created_at: Optional[datetime] = Field(default_factory=datetime.now)

class EventEmbeddingOut(BaseModel):
    """
    Schema for returning event embeddings
    Why: Controls what embedding data is exposed in API responses
    """
    id: str
    event_id: str
    tag: str
    embedding: List[float]
    created_at: Optional[datetime] = None

class SemanticSearchQuery(BaseModel):
    """
    Schema for semantic search requests
    Why: Validates search parameters and provides default values
    """
    query: str = Field(..., min_length=1, max_length=200, description="Search query text")
    limit: int = Field(default=5, ge=1, le=20, description="Maximum number of results")

class SemanticSearchResult(BaseModel):
    """
    Schema for semantic search results
    Why: Structured response showing events with their matching tags and scores
    """
    event: dict  # Event data
    matching_tags: List[str]  # Tags that matched the query
    score: float  # Similarity score