"""
MongoDB Logging & Audit Service.
Asynchronously records audit logs, login histories, system activities, and notifications in MongoDB.
"""

from datetime import datetime
from typing import Dict, Any, List, Optional
from app.database.mongodb import get_mongo_db
from app.core.logging import logger


class LogService:
    @staticmethod
    async def create_audit_log(
        user_email: str,
        action: str,
        resource: str,
        user_id: Optional[int] = None,
        ip_address: Optional[str] = None,
        details: Optional[Dict[str, Any]] = None
    ):
        """Creates an immutable audit log entry in MongoDB."""
        try:
            db = get_mongo_db()
            log_doc = {
                "user_id": user_id,
                "user_email": user_email,
                "action": action,
                "resource": resource,
                "ip_address": ip_address,
                "details": details or {},
                "timestamp": datetime.utcnow().isoformat()
            }
            await db.audit_logs.insert_one(log_doc)
        except Exception as e:
            logger.warning(f"Failed to record audit log in MongoDB: {str(e)}")

    @staticmethod
    async def create_login_log(
        user_email: str,
        status: str,
        ip_address: str = "127.0.0.1",
        user_agent: str = "Unknown"
    ):
        """Records authentication login attempt in MongoDB."""
        try:
            db = get_mongo_db()
            log_doc = {
                "user_email": user_email,
                "status": status,
                "ip_address": ip_address,
                "user_agent": user_agent,
                "timestamp": datetime.utcnow().isoformat()
            }
            await db.login_logs.insert_one(log_doc)
        except Exception as e:
            logger.warning(f"Failed to record login log in MongoDB: {str(e)}")

    @staticmethod
    async def get_recent_audit_logs(limit: int = 20) -> List[Dict[str, Any]]:
        """Retrieves recent audit logs ordered by timestamp descending."""
        try:
            db = get_mongo_db()
            cursor = db.audit_logs.find({}, {"_id": 0}).sort("timestamp", -1).limit(limit)
            return await cursor.to_list(length=limit)
        except Exception as e:
            logger.warning(f"Failed to retrieve audit logs: {str(e)}")
            return []

    @staticmethod
    async def create_notification(
        recipient_email: str,
        title: str,
        message: str,
        type: str = "info"
    ):
        """Dispatches an in-app notification in MongoDB."""
        try:
            db = get_mongo_db()
            notif_doc = {
                "recipient_email": recipient_email,
                "title": title,
                "message": message,
                "type": type,
                "read": False,
                "created_at": datetime.utcnow().isoformat()
            }
            await db.notifications.insert_one(notif_doc)
        except Exception as e:
            logger.warning(f"Failed to create notification: {str(e)}")

    @staticmethod
    async def get_user_notifications(recipient_email: str, limit: int = 20) -> List[Dict[str, Any]]:
        """Fetches unread/read notifications for a user."""
        try:
            db = get_mongo_db()
            cursor = db.notifications.find({"recipient_email": recipient_email}, {"_id": 0}).sort("created_at", -1).limit(limit)
            return await cursor.to_list(length=limit)
        except Exception as e:
            logger.warning(f"Failed to fetch notifications: {str(e)}")
            return []
