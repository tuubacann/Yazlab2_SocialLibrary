# backend/routers/likes.py

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sqlite3
from datetime import datetime

# DOĞRU VERİTABANI YOLU
DB_PATH = "database/app.db"

router = APIRouter(
    prefix="/likes",
    tags=["Likes"],
)

class LikeModel(BaseModel):
    user_id: int
    content_id: int


def get_conn():
    """Thread-safe SQLite bağlantısı açar"""
    return sqlite3.connect(DB_PATH, check_same_thread=False)


# -------------------------------------------------------
# 1) BEĞENME
# -------------------------------------------------------
@router.post("/add")
def add_like(data: LikeModel):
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

        # Zaten beğenmiş mi?
        cur.execute(
            "SELECT id FROM likes WHERE user_id=? AND content_id=?",
            (data.user_id, data.content_id),
        )
        if cur.fetchone():
            return {"message": "Zaten beğenilmiş."}

        now = datetime.utcnow().isoformat()

        # Beğeni ekle
        cur.execute(
            """
            INSERT INTO likes (user_id, content_id, created_at)
            VALUES (?, ?, ?)
            """,
            (data.user_id, data.content_id, now),
        )

        # Activity ekle
        cur.execute(
            """
            INSERT INTO activities (user_id, content_id, action, created_at)
            VALUES (?, ?, ?, ?)
            """,
            (data.user_id, data.content_id, "like", now),
        )

        conn.commit()
        return {"message": "İçerik beğenildi."}

    finally:
        conn.close()


# -------------------------------------------------------
# 2) BEĞENİ KALDIRMA
# -------------------------------------------------------
@router.delete("/remove")
def remove_like(data: LikeModel):
    conn = get_conn()
    cur = conn.cursor()

    try:
        cur.execute(
            "DELETE FROM likes WHERE user_id=? AND content_id=?",
            (data.user_id, data.content_id),
        )

        if cur.rowcount == 0:
            raise HTTPException(404, "Beğeni bulunamadı.")

        # Activity
        cur.execute(
            """
            INSERT INTO activities (user_id, content_id, action, created_at)
            VALUES (?, ?, ?, ?)
            """,
            (data.user_id, data.content_id, "unlike", datetime.utcnow().isoformat()),
        )

        conn.commit()
        return {"message": "Beğeni kaldırıldı."}

    finally:
        conn.close()


# -------------------------------------------------------
# 3) BEĞENİ SAYISI
# -------------------------------------------------------
@router.get("/count/{content_id}")
def like_count(content_id: int):
    conn = get_conn()
    cur = conn.cursor()

    try:
        cur.execute(
            "SELECT COUNT(*) FROM likes WHERE content_id=?",
            (content_id,),
        )
        count = cur.fetchone()[0] or 0

        return {
            "content_id": content_id,
            "like_count": count,
        }

    finally:
        conn.close()


# -------------------------------------------------------
# 4) KULLANICININ BEĞENDİKLERİ
# -------------------------------------------------------
@router.get("/user/{user_id}")
def liked_contents(user_id: int):
    conn = get_conn()
    cur = conn.cursor()

    try:
        cur.execute(
            """
            SELECT c.id, c.title, c.cover_url
            FROM likes
            JOIN contents c ON c.id = likes.content_id
            WHERE likes.user_id=?
            ORDER BY likes.created_at DESC
            """,
            (user_id,),
        )
        rows = cur.fetchall()

        return [
            {
                "content_id": row[0],
                "title": row[1],
                "cover_url": row[2],
            }
            for row in rows
        ]

    finally:
        conn.close()
