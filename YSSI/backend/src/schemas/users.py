# src/schemas/users.py
from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime

class UserProfileCreate(BaseModel):
    email: EmailStr
    name: str = Field(..., min_length=1, max_length=200)
    picture: Optional[str] = None
    google_sub: Optional[str] = None

class UserProfileUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    picture: Optional[str] = None

class UserProfileOut(BaseModel):
    id: str
    email: str
    name: str
    picture: Optional[str] = None
    google_sub: Optional[str] = None
    registered_events: List[str] = Field(default_factory=list)
    events_count: int = Field(default=0, description="Number of events registered for")
    last_login: Optional[datetime] = None
