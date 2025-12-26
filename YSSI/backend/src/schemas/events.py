# app/schemas/events.py
from pydantic import BaseModel, Field, field_validator
from typing import Optional, List
from datetime import datetime

class EventCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    date: datetime
    time: str = Field(..., pattern="^([01]?[0-9]|2[0-3]):[0-5][0-9]$")  # HH:MM format
    location: Optional[str] = Field(None, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    spots: int = Field(..., ge=0)
    tags: List[str] = Field(default_factory=list)

    # accept simple strings for tags and normalize
    @field_validator("tags", mode="before")
    @classmethod
    def normalize_tags(cls, v):
        if v is None:
            return []
        if isinstance(v, str):
            # comma or space separated to list
            parts = [p.strip() for p in v.replace(",", " ").split()]
            return [p for p in parts if p]
        return v

class EventUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    date: Optional[datetime] = None
    time: Optional[str] = Field(None, pattern="^([01]?[0-9]|2[0-3]):[0-5][0-9]$")
    location: Optional[str] = Field(None, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    spots: Optional[int] = Field(None, ge=0)
    tags: Optional[List[str]] = None

    @field_validator("tags", mode="before")
    @classmethod
    def normalize_tags(cls, v):
        if v is None:
            return None
        if isinstance(v, str):
            parts = [p.strip() for p in v.replace(",", " ").split()]
            return [p for p in parts if p]
        return v

class EventOut(BaseModel):
    id: str
    title: str
    date: datetime
    time: str
    location: Optional[str] = None
    description: Optional[str] = None
    spots: int
    tags: List[str]
