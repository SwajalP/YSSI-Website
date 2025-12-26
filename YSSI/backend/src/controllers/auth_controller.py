# src/controllers/auth_controller.py
from datetime import datetime, timedelta
from typing import Optional
import jwt
from fastapi import HTTPException
from src.controllers.users_controller import UsersController


class AuthController:
    def __init__(self, db, secret_key: str):
        self.db = db
        self.secret_key = secret_key
        self.users_controller = UsersController(db)

    async def create_or_update_user_from_google(self, google_user_info: dict) -> dict:
        """Create or update user from Google OAuth information"""
        email = google_user_info.get("email")
        name = google_user_info.get("name", "")
        picture = google_user_info.get("picture", "")
        google_sub = google_user_info.get("sub")

        if not email:
            raise HTTPException(status_code=400, detail="Email not provided by Google")

        # Check if user exists
        existing_user = await self.db.Users.find_one({"email": email})
        
        user_data = {
            "email": email,
            "name": name,
            "picture": picture,
            "google_sub": google_sub,
            "last_login": datetime.utcnow(),
        }

        if existing_user:
            # Update existing user
            await self.db.Users.update_one(
                {"_id": existing_user["_id"]},
                {"$set": user_data}
            )
            user_doc = await self.db.Users.find_one({"_id": existing_user["_id"]})
        else:
            # Create new user
            user_data.update({
                "registered_events": [],
                "created_at": datetime.utcnow(),
            })
            result = await self.db.Users.insert_one(user_data)
            user_doc = await self.db.Users.find_one({"_id": result.inserted_id})

        return user_doc

    def generate_jwt_token(self, user_data: dict) -> str:
        """Generate JWT token for authenticated user"""
        payload = {
            "sub": user_data["email"],
            "name": user_data.get("name", ""),
            "picture": user_data.get("picture", ""),
            "exp": datetime.utcnow() + timedelta(days=30),  # Token expires in 30 days
            "iat": datetime.utcnow(),
        }
        
        token = jwt.encode(payload, self.secret_key, algorithm="HS256")
        return token

    def verify_jwt_token(self, token: str) -> Optional[dict]:
        """Verify and decode JWT token"""
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=["HS256"])
            return payload
        except jwt.ExpiredSignatureError:
            raise HTTPException(status_code=401, detail="Token has expired")
        except jwt.InvalidTokenError:
            raise HTTPException(status_code=401, detail="Invalid token")

    async def get_current_user(self, token: str) -> dict:
        """Get current user from JWT token"""
        payload = self.verify_jwt_token(token)
        email = payload.get("sub")
        
        if not email:
            raise HTTPException(status_code=401, detail="Invalid token payload")
        
        user_doc = await self.db.Users.find_one({"email": email})
        if not user_doc:
            raise HTTPException(status_code=404, detail="User not found")
        
        return user_doc