from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import MongoClient
import os
from typing import Optional


class Database:
    client: Optional[AsyncIOMotorClient] = None
    database = None


db = Database()

async def get_database():
    """Get database connection"""
    return db.database

async def connect_to_mongo():
    """Create database connection"""
    # Get MongoDB URL from environment variable or use default
    mongodb_url = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
    db.client = AsyncIOMotorClient(mongodb_url)
    db.database = db.client.get_database(os.getenv("DATABASE_NAME", "team21"))
    print("Connected to MongoDB")

async def close_mongo_connection():
    """Close database connection"""
    if db.client:
        db.client.close()
        print("Disconnected from MongoDB")
