from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sqlite3
from datetime import datetime

router = APIRouter(
    prefix="/reviews",
    tags=["Reviews"]
)

# ----------------------------
# REVIEW MODEL
# ----------------------------
class ReviewModel(BaseModel):
    user_id: int
    content_id: int
    rating: int | None = None   # 1–10 arası isteğe bağlı
    comment: str


# ----------------------------
# Yorum Ekle
# ----------------------------
@router.post("/add")
def add_review(data: ReviewModel):
    conn = sqlite3.connect("database/app.db")
    cur = conn.cursor()

    # Kullanıcı var mı?
    cur.execute("SELECT id FROM users WHERE id=?", (data.user_id,))
    if cur.fetchone() is None:
        conn.close()
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı.")

    # İçerik var mı?
    cur.execute("SELECT id FROM contents WHERE id=?", (data.content_id,))
    if cur.fetchone() is None:
        conn.close()
        raise HTTPException(status_code=404, detail="İçerik bulunamadı.")

    # Rating kontrolü (hatalı değer gelirse)
    if data.rating is not None and not (1 <= data.rating <= 10):
        raise HTTPException(status_code=400, detail="Rating 1–10 arasında olmalıdır.")

    # Yorum ekleme
    cur.execute("""
        INSERT INTO reviews (user_id, content_id, rating, comment, created_at)
        VALUES (?, ?, ?, ?, ?)
    """, (
        data.user_id,
        data.content_id,
        data.rating,
        data.comment,
        datetime.utcnow().isoformat()
    ))

    conn.commit()
    conn.close()

    return {"message": "Yorum başarıyla eklendi."}


# ----------------------------
# Bir içeriğin tüm yorumları
# ----------------------------
@router.get("/content/{content_id}")
def get_reviews_for_content(content_id: int):
    conn = sqlite3.connect("database/app.db")
    cur = conn.cursor()

    cur.execute("""
        SELECT reviews.id,
               users.username,
               reviews.rating,
               reviews.comment,
               reviews.created_at
        FROM reviews
        JOIN users ON reviews.user_id = users.id
        WHERE reviews.content_id=?
        ORDER BY reviews.created_at DESC
    """, (content_id,))

    rows = cur.fetchall()
    conn.close()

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


# ----------------------------
# Bir kullanıcının tüm yorumları
# ----------------------------
@router.get("/user/{user_id}")
def get_reviews_by_user(user_id: int):
    conn = sqlite3.connect("database/app.db")
    cur = conn.cursor()

    cur.execute("""
        SELECT reviews.id,
               contents.title,
               reviews.rating,
               reviews.comment,
               reviews.created_at
        FROM reviews
        JOIN contents ON reviews.content_id = contents.id
        WHERE reviews.user_id=?
        ORDER BY reviews.created_at DESC
    """, (user_id,))

    rows = cur.fetchall()
    conn.close()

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


# ----------------------------
# Ortalama Rating Hesaplama
# ----------------------------
@router.get("/average/{content_id}")
def get_rating_average(content_id: int):
    conn = sqlite3.connect("database/app.db")
    cur = conn.cursor()

    cur.execute("""
        SELECT rating
        FROM reviews
        WHERE content_id=?
    """, (content_id,))

    rows = cur.fetchall()
    conn.close()

    # Hiç yorum yoksa
    if not rows:
        return {
            "content_id": content_id,
            "review_count": 0,
            "average": 0
        }

    # Null rating değerlerini ayıkla
    numeric_ratings = [r[0] for r in rows if r[0] is not None]

    if not numeric_ratings:
        return {
            "content_id": content_id,
            "review_count": len(rows),
            "average": 0
        }

    avg = sum(numeric_ratings) / len(numeric_ratings)

    return {
        "content_id": content_id,
        "review_count": len(numeric_ratings),
        "average": round(avg, 2)
    }
