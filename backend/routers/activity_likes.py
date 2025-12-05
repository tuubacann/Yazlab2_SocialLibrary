from fastapi import APIRouter
import sqlite3
import os
from datetime import datetime, timezone, timedelta

router = APIRouter(prefix="/activity-likes", tags=["Activity Likes"])

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "database", "app.db")

def get_conn():
    return sqlite3.connect(DB_PATH, check_same_thread=False)

def now_tr():
    return datetime.now(timezone(timedelta(hours=3))).isoformat()


@router.post("/toggle")
def toggle_activity_like(user_id: int, activity_id: int):
    conn = get_conn()
    cur = conn.cursor()

    # Daha önce beğenilmiş mi?
    cur.execute(
        "SELECT id FROM activity_likes WHERE user_id=? AND activity_id=?",
        (user_id, activity_id)
    )
    row = cur.fetchone()

    if row:
        # Beğeniyi kaldır
        cur.execute(
            "DELETE FROM activity_likes WHERE user_id=? AND activity_id=?",
            (user_id, activity_id)
        )
        conn.commit()
        conn.close()
        return {"liked": False}

    # Beğeni ekle
    cur.execute(
        "INSERT INTO activity_likes (user_id, activity_id, created_at) VALUES (?, ?, ?)",
        (user_id, activity_id, now_tr())
    )
    conn.commit()
    conn.close()

    return {"liked": True}

