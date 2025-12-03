# backend/routers/feed.py

from fastapi import APIRouter, HTTPException
import sqlite3
from datetime import datetime

# PROJEDE KULLANDIĞIN DOĞRU YOL
DB_PATH = "database/app.db"

router = APIRouter(
    prefix="/feed",
    tags=["Feed"],
)


def get_conn():
    """Database bağlantısı açar."""
    return sqlite3.connect(DB_PATH, check_same_thread=False)


@router.get("/ping")
def feed_ping():
    return {"message": "feed router is working"}


# ---------------------------------------------------
# GLOBAL FEED — herkesin aktiviteleri
# ---------------------------------------------------
@router.get("/global")
def global_feed(limit: int = 50):
    try:
        conn = get_conn()
        cur = conn.cursor()

        cur.execute(
            """
            SELECT a.id,
                   a.user_id,
                   u.username,
                   a.content_id,
                   c.title,
                   a.action,
                   a.created_at
            FROM activities a
            LEFT JOIN users u ON u.id = a.user_id
            LEFT JOIN contents c ON c.id = a.content_id
            ORDER BY a.created_at DESC
            LIMIT ?
            """,
            (limit,),
        )

        rows = cur.fetchall()

        return [
            {
                "activity_id": r[0],
                "user_id": r[1],
                "username": r[2],
                "content_id": r[3],
                "content_title": r[4],
                "action": r[5],
                "created_at": r[6],
            }
            for r in rows
        ]

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        conn.close()
