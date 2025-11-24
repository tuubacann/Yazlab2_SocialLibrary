from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sqlite3
from datetime import datetime

router = APIRouter(
    prefix="/likes",
    tags=["Likes"]
)

class LikeModel(BaseModel):
    user_id: int
    content_id: int


# -----------------------------------
# İçerik Beğen
# -----------------------------------
@router.post("/add")
def add_like(data: LikeModel):
    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    # Kullanıcı var mı?
    cursor.execute("SELECT id FROM users WHERE id=?", (data.user_id,))
    if cursor.fetchone() is None:
        conn.close()
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı.")

    # İçerik var mı?
    cursor.execute("SELECT id FROM contents WHERE id=?", (data.content_id,))
    if cursor.fetchone() is None:
        conn.close()
        raise HTTPException(status_code=404, detail="İçerik bulunamadı.")

    # Zaten beğenmiş mi?
    cursor.execute("""
        SELECT id FROM likes
        WHERE user_id=? AND content_id=?
    """, (data.user_id, data.content_id))
    if cursor.fetchone():
        conn.close()
        return {"message": "Zaten beğenilmiş."}

    cursor.execute("""
        INSERT INTO likes (user_id, content_id, created_at)
        VALUES (?, ?, ?)
    """, (data.user_id, data.content_id, datetime.utcnow().isoformat()))

    conn.commit()
    conn.close()

    return {"message": "İçerik beğenildi."}


# -----------------------------------
# Beğeni Kaldır
# -----------------------------------
@router.delete("/remove")
def remove_like(data: LikeModel):
    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    cursor.execute("""
        DELETE FROM likes
        WHERE user_id=? AND content_id=?
    """, (data.user_id, data.content_id))

    conn.commit()
    conn.close()

    return {"message": "Beğeni kaldırıldı."}


# -----------------------------------
# İçeriğin toplam beğeni sayısı
# -----------------------------------
@router.get("/count/{content_id}")
def like_count(content_id: int):
    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    cursor.execute("""
        SELECT COUNT(*)
        FROM likes
        WHERE content_id=?
    """, (content_id,))

    count = cursor.fetchone()[0]
    conn.close()

    return {
        "content_id": content_id,
        "like_count": count
    }


# -----------------------------------
# Kullanıcının beğendiği tüm içerikler
# -----------------------------------
@router.get("/user/{user_id}")
def liked_contents_by_user(user_id: int):
    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    cursor.execute("""
        SELECT contents.id, contents.title, contents.cover_url
        FROM likes
        JOIN contents ON contents.id = likes.content_id
        WHERE likes.user_id=?
    """, (user_id,))

    rows = cursor.fetchall()
    conn.close()

    return [
        {
            "content_id": r[0],
            "title": r[1],
            "cover_url": r[2]
        }
        for r in rows
    ]
