# app/routers/availability.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
import os
from dotenv import load_dotenv
load_dotenv()

router = APIRouter(prefix="/availability", tags=["availability"])

# ---------- request/response schemas ----------

class AvailabilityRequest(BaseModel):
    text: str

class AvailabilityItem(BaseModel):
    date: str
    start: str
    end: str

class AvailabilityResponse(BaseModel):
    availability: List[AvailabilityItem]

@router.post("", response_model=AvailabilityResponse)
async def parse_availability(payload: AvailabilityRequest):
    # Return a hardcoded response or a simple echo for now
    hardcoded_availability = [
        {"date": "friday", "start": "0900", "end": "1230"},
        {"date": "saturday", "start": "1400", "end": "1700"}
    ]
    return {"availability": hardcoded_availability}
