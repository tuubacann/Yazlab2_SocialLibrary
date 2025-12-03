# backend/routers/reviews.py

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sqlite3
from datetime import datetime

# DOĞRU VERİTABANI YOLU
DB_PATH = "database/app.db"

router = APIRouter(
    prefix="/reviews",
    tags=["Reviews"],
)

class ReviewModel(BaseModel):
    user_id: int
    content_id: int
    rating: int | None = None  # 1–10 arası, opsiyonel
    comment: str


def get_conn():
    """Thread-safe SQLite bağlantısı açar."""
    return sqlite3.connect(DB_PATH, check_same_thread=False)


# -------------------------------------------------------
# 1) YORUM EKLE
# -------------------------------------------------------
@router.post("/add")
def add_review(data: ReviewModel):
    conn = get_conn()
    cur = conn.cursor()

    try:
        # Kullanıcı var mı?
        cur.execute("SELECT id FROM users WHERE id=?", (data.user_id,))
        if cur.fetchone() is None:
            raise HTTPException(404, "Kullanıcı bulunamadı.")

        # İçerik var mı?
        cur.execute("SELECT id FROM contents WHERE id=?", (data.content_id,))
        if cur.fetchone() is None:
            raise HTTPException(404, "İçerik bulunamadı.")

        # Rating kontrolü
        if data.rating is not None and not (1 <= data.rating <= 10):
            raise HTTPException(400, "Rating 1–10 arasında olmalıdır.")

        now = datetime.utcnow().isoformat()

        # Review ekle
        cur.execute("""
            INSERT INTO reviews (user_id, content_id, rating, comment, created_at)
            VALUES (?, ?, ?, ?, ?)
        """, (data.user_id, data.content_id, data.rating, data.comment, now))

        # Activity ekle
        cur.execute("""
            INSERT INTO activities (user_id, content_id, action, created_at)
            VALUES (?, ?, ?, ?)
        """, (data.user_id, data.content_id, "review", now))

        conn.commit()
        return {"message": "Yorum başarıyla eklendi."}

    finally:
        conn.close()


# -------------------------------------------------------
# 2) BELİRLİ İÇERİĞİN TÜM YORUMLARI
# -------------------------------------------------------
@router.get("/content/{content_id}")
def get_reviews_for_content(content_id: int):
    conn = get_conn()
    cur = conn.cursor()

    try:
        cur.execute("""
            SELECT r.id,
                   u.username,
                   r.rating,
                   r.comment,
                   r.created_at
            FROM reviews r
            JOIN users u ON r.user_id = u.id
            WHERE r.content_id=?
            ORDER BY r.created_at DESC
        """, (content_id,))

        rows = cur.fetchall()

        return [
            {
                "review_id": r[0],
                "username": r[1],
                "rating": r[2],
                "comment": r[3],
                "created_at": r[4]
            }
            for r in rows
        ]

    finally:
        conn.close()


# -------------------------------------------------------
# 3) KULLANICININ YORUMLARI
# -------------------------------------------------------
@router.get("/user/{user_id}")
def get_reviews_by_user(user_id: int):
    conn = get_conn()
    cur = conn.cursor()

    try:
        cur.execute("""
            SELECT r.id,
                   c.title,
                   r.rating,
                   r.comment,
                   r.created_at
            FROM reviews r
            JOIN contents c ON r.content_id = c.id
            WHERE r.user_id=?
            ORDER BY r.created_at DESC
        """, (user_id,))

        rows = cur.fetchall()

        return [
            {
                "review_id": r[0],
                "content_title": r[1],
                "rating": r[2],
                "comment": r[3],
                "created_at": r[4]
            }
            for r in rows
        ]

    finally:
        conn.close()


# -------------------------------------------------------
# 4) ORTALAMA PUAN
# -------------------------------------------------------
@router.get("/average/{content_id}")
def get_rating_average(content_id: int):
    conn = get_conn()
    cur = conn.cursor()

    try:
        cur.execute("SELECT rating FROM reviews WHERE content_id=?", (content_id,))
        rows = cur.fetchall()

        if not rows:
            return {"content_id": content_id, "review_count": 0, "average": 0}

        numeric = [r[0] for r in rows if r[0] is not None]

        if not numeric:
            return {"content_id": content_id, "review_count": len(rows), "average": 0}

        avg = sum(numeric) / len(numeric)

        return {
            "content_id": content_id,
            "review_count": len(numeric),
            "average": round(avg, 2)
        }

    finally:
        conn.close()
