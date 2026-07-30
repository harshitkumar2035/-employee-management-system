"""
Secondary Database Connection Manager - MongoDB (via Async Motor Driver).
Stores unstructured audit logs, login events, system activity feeds, and notifications.
"""

from typing import Optional
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.core.config import settings
from app.core.logging import logger


class MongoDBManager:
    """Async Motor MongoDB client lifecycle manager."""
    client: Optional[AsyncIOMotorClient] = None
    db: Optional[AsyncIOMotorDatabase] = None


mongodb = MongoDBManager()


async def connect_to_mongo():
    """
    Establishes connection to MongoDB Atlas / Local cluster on app startup.
    Creates necessary indexes for audit logs, login logs, notifications, and activities.
    """
    logger.info("Connecting to MongoDB Database...")
    try:
        mongodb.client = AsyncIOMotorClient(
            settings.MONGODB_URL,
            serverSelectionTimeoutMS=5000
        )
        mongodb.db = mongodb.client[settings.MONGODB_DB_NAME]
        
        # Ping MongoDB to verify connection
        await mongodb.client.admin.command('ping')
        logger.info(f"Connected to MongoDB database: {settings.MONGODB_DB_NAME}")

        # Create indexes for high-query performance
        await mongodb.db.audit_logs.create_index([("created_at", -1)])
        await mongodb.db.audit_logs.create_index("user_id")
        await mongodb.db.login_logs.create_index([("timestamp", -1)])
        await mongodb.db.notifications.create_index([("recipient_email", 1), ("read", 1)])
        await mongodb.db.recent_activities.create_index([("created_at", -1)])
        
    except Exception as e:
        logger.warning(f"MongoDB connection notice: {str(e)}. System will continue with fallback logger.")


async def close_mongo_connection():
    """Closes MongoDB Async Motor connection on app shutdown."""
    if mongodb.client:
        logger.info("Closing MongoDB connection...")
        mongodb.client.close()
        logger.info("MongoDB connection closed.")


def get_mongo_db() -> AsyncIOMotorDatabase:
    """Returns active MongoDB AsyncIOMotorDatabase instance."""
    if mongodb.db is None:
        raise RuntimeError("MongoDB is not initialized. Ensure connect_to_mongo() was called.")
    return mongodb.db
