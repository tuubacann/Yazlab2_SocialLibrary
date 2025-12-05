from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sqlite3
import os
from datetime import datetime, timezone, timedelta

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "database", "app.db")

router = APIRouter(prefix="/reviews", tags=["Reviews"])

class ReviewModel(BaseModel):
    user_id: int
    content_id: int
    comment: str
    rating: int | None = None

def get_conn():
    return sqlite3.connect(DB_PATH, check_same_thread=False)

def now_tr():
    return datetime.now(timezone(timedelta(hours=3))).isoformat()

# ----------------------------------------------------
# YORUM EKLE
# ----------------------------------------------------
@router.post("/add")
def add_review(data: ReviewModel):
    conn = get_conn()
    cur = conn.cursor()

    # Rating kontrolü
    if data.rating is not None and (data.rating < 1 or data.rating > 10):
        raise HTTPException(400, "Puan 1–10 arasında olmalıdır")

    # ⭐ DOĞRU: now_tr() kullanılacak
    cur.execute(
        """
        INSERT INTO reviews (user_id, content_id, comment, rating, created_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (data.user_id, data.content_id, data.comment, data.rating, now_tr()),
    )

    # FEED İÇİN ACTIVITY EKLE
    cur.execute(
        """
        INSERT INTO activities (user_id, content_id, action, created_at)
        VALUES (?, ?, ?, ?)
        """,
        (data.user_id, data.content_id, "review_add", now_tr()),
    )

    conn.commit()
    conn.close()

    return {"message": "Yorum eklendi"}

# ----------------------------------------------------
# BİR İÇERİĞİN TÜM YORUMLARI
# ----------------------------------------------------
@router.get("/content/{content_id}")
def reviews_by_content(content_id: int):
    conn = get_conn()
    cur = conn.cursor()

    cur.execute(
        """
        SELECT id, user_id, comment, rating, created_at
        FROM reviews
        WHERE content_id=?
        ORDER BY created_at DESC
        """,
        (content_id,),
    )

    rows = cur.fetchall()
    conn.close()

    return [
        {
            "review_id": r[0],
            "user_id": r[1],
            "comment": r[2],
            "rating": r[3],
            "created_at": r[4],
        }
        for r in rows
    ]
