# src/controllers/users_controller.py
from typing import List, Optional

from bson import ObjectId
from fastapi import HTTPException
from src.schemas.users import UserProfileCreate, UserProfileUpdate, UserProfileOut


class UsersController:
    def __init__(self, db):
        self.db = db

    def _to_user_out(self, doc) -> UserProfileOut:
        return UserProfileOut(
            id=str(doc["_id"]),
            email=doc["email"],
            name=doc.get("name", ""),
            picture=doc.get("picture"),
            google_sub=doc.get("google_sub"),
            registered_events=doc.get("registered_events", []),
            events_count=doc.get("events_count", 0),
            last_login=doc.get("last_login"),
        )

    def _oid_from_str(self, s: str) -> ObjectId:
        try:
            return ObjectId(s)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid id")

    async def create_user(self, payload: UserProfileCreate) -> UserProfileOut:
        data = payload.model_dump()
        res = await self.db.Users.insert_one(data)
        doc = await self.db.Users.find_one({"_id": res.inserted_id})
        return self._to_user_out(doc)

    async def get_user(self, user_id: str) -> UserProfileOut:
        doc = await self.db.Users.find_one({"_id": self._oid_from_str(user_id)})
        if not doc:
            raise HTTPException(status_code=404, detail="User not found")
        return self._to_user_out(doc)

    async def get_user_by_email(self, email: str) -> Optional[UserProfileOut]:
        doc = await self.db.Users.find_one({"email": email})
        if not doc:
            return None
        return self._to_user_out(doc)

    async def list_users(
        self,
        page: int = 1,
        page_size: int = 50,
        sort_by: str = "name",
        order: str = "asc",
    ) -> List[UserProfileOut]:

        sort_field = {"name": "name", "email": "email", "last_login": "last_login"}[sort_by]
        sort_dir = 1 if order == "asc" else -1

        skip = (page - 1) * page_size

        cursor = (
            self.db.Users.find({})
            .sort(sort_field, sort_dir)
            .skip(skip)
            .limit(page_size)
        )

        docs = [self._to_user_out(d) async for d in cursor]
        return docs

    async def update_user(self, user_id: str, payload: UserProfileUpdate) -> UserProfileOut:

        update = {k: v for k, v in payload.model_dump().items() if v is not None}
        if not update:
            raise HTTPException(status_code=400, detail="No fields to update")

        oid = self._oid_from_str(user_id)
        res = await self.db.Users.update_one({"_id": oid}, {"$set": update})
        if res.matched_count == 0:
            raise HTTPException(status_code=404, detail="User not found")

        doc = await self.db.Users.find_one({"_id": oid})
        return self._to_user_out(doc)

    async def delete_user(self, user_id: str) -> None:

        res = await self.db.Users.delete_one({"_id": self._oid_from_str(user_id)})
        if res.deleted_count == 0:
            raise HTTPException(status_code=404, detail="User not found")

    async def get_leaderboard(
        self,
        page: int = 1,
        page_size: int = 50,
    ) -> List[UserProfileOut]:

        skip = (page - 1) * page_size

        cursor = (
            self.db.Users.find({})
            .sort("events_count", -1)  # Sort by events_count descending (highest first)
            .skip(skip)
            .limit(page_size)
        )

        docs = [self._to_user_out(d) async for d in cursor]
        return docs

    async def migrate_events_count(self) -> dict:

        # Find users without events_count field or with null/incorrect values
        cursor = self.db.Users.find({
            "$or": [
                {"events_count": {"$exists": False}},
                {"events_count": None}
            ]
        })
        
        updated_count = 0
        async for user_doc in cursor:
            registered_events = user_doc.get("registered_events", [])
            events_count = len(registered_events)
            
            await self.db.Users.update_one(
                {"_id": user_doc["_id"]},
                {"$set": {"events_count": events_count}}
            )
            updated_count += 1
        
        return {"updated_users": updated_count}

    async def register_for_event(self, user_id: str, event_id: str) -> UserProfileOut:

        oid = self._oid_from_str(user_id)
        
        # Check if user exists
        user_doc = await self.db.Users.find_one({"_id": oid})
        if not user_doc:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Check if event exists and has available spots
        event_oid = self._oid_from_str(event_id)
        event_doc = await self.db.events.find_one({"_id": event_oid})
        if not event_doc:
            raise HTTPException(status_code=404, detail="Event not found")
        
        # Check if event has available spots
        current_spots = event_doc.get("spots", 0)
        if current_spots <= 0:
            raise HTTPException(status_code=400, detail="Event is full - no available spots")
        
        # Check if already registered
        registered_events = user_doc.get("registered_events", [])
        if event_id in registered_events:
            raise HTTPException(status_code=400, detail="User already registered for this event")
        
        # Add event to user's registered events and increment events_count
        user_update = await self.db.Users.update_one(
            {"_id": oid},
            {
                "$addToSet": {"registered_events": event_id},
                "$inc": {"events_count": 1}
            }
        )
        
        if user_update.modified_count == 0:
            raise HTTPException(status_code=500, detail="Failed to register for event")
        
        # Decrement event spots (with safeguard against negative numbers)
        event_update = await self.db.events.update_one(
            {"_id": event_oid, "spots": {"$gt": 0}},
            {"$inc": {"spots": -1}}
        )
        
        if event_update.modified_count == 0:
            # Rollback user registration if event update failed
            await self.db.Users.update_one(
                {"_id": oid},
                {
                    "$pull": {"registered_events": event_id},
                    "$inc": {"events_count": -1}
                }
            )
            raise HTTPException(status_code=400, detail="Event is full - no available spots")
        
        # Return updated user
        updated_doc = await self.db.Users.find_one({"_id": oid})
        return self._to_user_out(updated_doc)

    async def unregister_from_event(self, user_id: str, event_id: str) -> UserProfileOut:

        oid = self._oid_from_str(user_id)
        
        # Check if user exists
        user_doc = await self.db.Users.find_one({"_id": oid})
        if not user_doc:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Check if event exists
        event_oid = self._oid_from_str(event_id)
        event_doc = await self.db.events.find_one({"_id": event_oid})
        if not event_doc:
            raise HTTPException(status_code=404, detail="Event not found")
        
        # Remove event from user's registered events and decrement events_count
        user_update = await self.db.Users.update_one(
            {"_id": oid},
            {
                "$pull": {"registered_events": event_id},
                "$inc": {"events_count": -1}
            }
        )
        
        if user_update.modified_count == 0:
            raise HTTPException(status_code=400, detail="User was not registered for this event")
        
        # Increment event spots (restore the spot)
        await self.db.events.update_one(
            {"_id": event_oid},
            {"$inc": {"spots": 1}}
        )
        
        # Return updated user
        updated_doc = await self.db.Users.find_one({"_id": oid})
        return self._to_user_out(updated_doc)