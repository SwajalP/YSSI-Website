# src/controllers/events_controller.py
from datetime import datetime
from typing import List, Optional

from bson import ObjectId
from fastapi import HTTPException
from src.schemas.events import EventCreate, EventUpdate, EventOut


class EventsController:
    def __init__(self, db):
        self.db = db

    def _to_event_out(self, doc) -> EventOut:
        """Convert MongoDB document to EventOut schema"""
        return EventOut(
            id=str(doc["_id"]),
            title=doc["title"],
            date=doc["date"],
            time=doc["time"],
            location=doc.get("location"),
            description=doc.get("description"),
            spots=doc["spots"],
            tags=doc.get("tags", []),
        )

    def _oid_from_str(self, s: str) -> ObjectId:
        """Convert string to ObjectId with error handling"""
        try:
            return ObjectId(s)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid id")

    async def create_event(self, payload: EventCreate) -> EventOut:
        """Create a new event"""
        data = payload.model_dump()
        res = await self.db.events.insert_one(data)
        doc = await self.db.events.find_one({"_id": res.inserted_id})
        return self._to_event_out(doc)

    async def get_event(self, event_id: str) -> EventOut:
        """Get a single event by ID"""
        doc = await self.db.events.find_one({"_id": self._oid_from_str(event_id)})
        if not doc:
            raise HTTPException(status_code=404, detail="Event not found")
        return self._to_event_out(doc)

    async def list_events(
        self,
        page: int = 1,
        page_size: int = 12,
        q: Optional[str] = None,
        tag: Optional[str] = None,
        upcoming: Optional[bool] = None,
        sort_by: str = "date",
        order: str = "asc",
    ) -> List[EventOut]:
        """List events with filtering, search, sort, and pagination"""
        filter_q = {}

        # Search functionality
        if q:
            filter_q["$or"] = [
                {"title": {"$regex": q, "$options": "i"}},
                {"description": {"$regex": q, "$options": "i"}},
                {"tags": {"$regex": q, "$options": "i"}},
            ]

        # Tag filtering
        if tag:
            filter_q["tags"] = tag

        # Upcoming events filter
        if upcoming:
            filter_q["date"] = {"$gte": datetime.now()}

        # Sorting
        sort_field = {"date": "date", "title": "title", "spots": "spots"}[sort_by]
        sort_dir = 1 if order == "asc" else -1

        # Pagination
        skip = (page - 1) * page_size

        cursor = (
            self.db.events.find(filter_q)
            .sort(sort_field, sort_dir)
            .skip(skip)
            .limit(page_size)
        )

        docs = [self._to_event_out(d) async for d in cursor]
        return docs

    async def count_events(
        self,
        q: Optional[str] = None,
        tag: Optional[str] = None,
        upcoming: Optional[bool] = None,
    ) -> dict:
        """Count events with optional filtering"""
        filter_q = {}
        if q:
            filter_q["$or"] = [
                {"title": {"$regex": q, "$options": "i"}},
                {"description": {"$regex": q, "$options": "i"}},
                {"tags": {"$regex": q, "$options": "i"}},
            ]
        if tag:
            filter_q["tags"] = tag
        if upcoming:
            filter_q["date"] = {"$gte": datetime.now()}
        
        total = await self.db.events.count_documents(filter_q)
        return {"total": total}

    async def update_event(self, event_id: str, payload: EventUpdate) -> EventOut:
        """Update an existing event"""
        update = {k: v for k, v in payload.model_dump().items() if v is not None}
        if not update:
            raise HTTPException(status_code=400, detail="No fields to update")

        oid = self._oid_from_str(event_id)
        res = await self.db.events.update_one({"_id": oid}, {"$set": update})
        if res.matched_count == 0:
            raise HTTPException(status_code=404, detail="Event not found")

        doc = await self.db.events.find_one({"_id": oid})
        return self._to_event_out(doc)

    async def delete_event(self, event_id: str) -> None:
        """Delete an event"""
        res = await self.db.events.delete_one({"_id": self._oid_from_str(event_id)})
        if res.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Event not found")