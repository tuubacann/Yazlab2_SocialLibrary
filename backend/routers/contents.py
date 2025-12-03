# backend/routers/Content.py
from fastapi import APIRouter, HTTPException
import sqlite3
import os
from backend.services.fetch_external import fetch_movies, fetch_books

router = APIRouter(
    prefix="/contents",
    tags=["Contents"],
)

import os
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "database", "app.db")

def get_conn():
    return sqlite3.connect(DB_PATH)

@router.get("/all")
def get_all_contents():
    conn = get_conn()
    cur = conn.cursor()

    try:
        cur.execute("""
            SELECT id, title, type, description, year, cover_url 
            FROM contents
            ORDER BY id DESC
        """)
        rows = cur.fetchall()

        contents = []
        for r in rows:
            content_id = r[0]

            # Rating / yorum
            cur.execute("SELECT rating FROM reviews WHERE content_id=?", (content_id,))
            ratings = [x[0] for x in cur.fetchall() if x[0] is not None]
            review_count = len(ratings)
            avg_rating = round(sum(ratings) / review_count, 1) if review_count else 0

            # Likes
            cur.execute("SELECT COUNT(*) FROM likes WHERE content_id=?", (content_id,))
            like_count = cur.fetchone()[0] or 0

            contents.append({
                "id": content_id,
                "title": r[1],
                "type": r[2],
                "description": r[3],
                "year": r[4],
                "cover_url": r[5],
                "likes": like_count,
                "rating": avg_rating,
                "reviews": review_count,
            })

        return contents

    finally:
        conn.close()


@router.post("/fetch_all")
def fetch_all_data():
    fetch_movies()
    fetch_books()
    return {"message": "80 film + 80 kitap başarıyla eklendi!"}

@router.post("/add")
def add_content(data: dict):
    """
    SearchPage tarafından gönderilen içeriği veritabanına kaydeder.
    Aynı external_id varsa tekrar eklemez.
    """
    conn = get_conn()
    cur = conn.cursor()

    external_id = data.get("external_id")
    type_ = data.get("type")
    title = data.get("title")
    description = data.get("description")
    year = data.get("year")
    cover_url = data.get("cover_url")

    if not title:
        raise HTTPException(400, "Başlık gerekli.")

    # Zaten kayıtlı mı?
    cur.execute(
        "SELECT id FROM contents WHERE external_id=?",
        (external_id,)
    )
    row = cur.fetchone()

    if row:
        # Zaten varsa ID'yi geri döndür
        conn.close()
        return {"id": row[0]}

    # Yeni içerik ekle
    cur.execute(
        """
        INSERT INTO contents (external_id, type, title, description, year, cover_url)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (external_id, type_, title, description, year, cover_url)
    )

    conn.commit()
    new_id = cur.lastrowid
    conn.close()

    return {"id": new_id}
@router.get("/{content_id}")
def get_content_detail(content_id: int):
    conn = get_conn()
    cur = conn.cursor()
    try:
        cur.execute(
            """
            SELECT id, title, description, year, type, cover_url
            FROM contents
            WHERE id=?
            """,
            (content_id,),
        )
        row = cur.fetchone()
        if row is None:
            raise HTTPException(404, "İçerik bulunamadı.")

        return {
            "id": row[0],
            "title": row[1],
            "description": row[2],
            "year": row[3],
            "type": row[4],
            "cover_url": row[5],
        }
    finally:
        conn.close()


@router.get("/stats/{content_id}")
def get_content_stats(content_id: int):
    conn = get_conn()
    cur = conn.cursor()
    try:
        # Rating / yorum
        cur.execute("SELECT rating FROM reviews WHERE content_id=?", (content_id,))
        rows = cur.fetchall()
        ratings = [r[0] for r in rows if r[0] is not None]
        review_count = len(ratings)
        avg_rating = round(sum(ratings) / review_count, 2) if review_count else 0

        # Beğeni
        cur.execute("SELECT COUNT(*) FROM likes WHERE content_id=?", (content_id,))
        like_count = cur.fetchone()[0] or 0

        return {
            "content_id": content_id,
            "review_count": review_count,
            "average_rating": avg_rating,
            "like_count": like_count,
        }
    finally:
        conn.close()
