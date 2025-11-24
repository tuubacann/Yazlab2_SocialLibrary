from fastapi import APIRouter, HTTPException
import sqlite3
from pydantic import BaseModel

router = APIRouter(
    prefix="/library",
    tags=["Library"]
)

class LibraryAdd(BaseModel):
    user_id: int
    content_id: int
    status: str   # watched, to_watch, read, to_read

# ----------------------------
# İçeriği Kütüphaneye Ekle
# ----------------------------
@router.post("/add")
def add_to_library(data: LibraryAdd):
    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    # Kullanıcı var mı?
    cursor.execute("SELECT id FROM users WHERE id=?", (data.user_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı.")

    # İçerik var mı?
    cursor.execute("SELECT id FROM contents WHERE id=?", (data.content_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="İçerik bulunamadı.")

    # Daha önce eklenmiş mi?
    cursor.execute("""
        SELECT id FROM library
        WHERE user_id=? AND content_id=?
    """, (data.user_id, data.content_id))
    exists = cursor.fetchone()

    if exists:
        conn.close()
        return {"message": "Zaten kütüphanede var."}

    cursor.execute("""
        INSERT INTO library (user_id, content_id, status)
        VALUES (?, ?, ?)
    """, (data.user_id, data.content_id, data.status))

    conn.commit()
    conn.close()

    return {"message": "Kütüphaneye eklendi."}

# ----------------------------
# Durum Güncelleme
# ----------------------------
@router.put("/update")
def update_library(user_id: int, content_id: int, status: str):
    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE library
        SET status=?
        WHERE user_id=? AND content_id=?
    """, (status, user_id, content_id))

    conn.commit()
    conn.close()

    return {"message": "Durum güncellendi."}

# ----------------------------
# Kütüphaneyi Listele
# ----------------------------
@router.get("/{user_id}")
def get_library(user_id: int):
    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    cursor.execute("""
        SELECT library.content_id, library.status, contents.title, contents.cover_url
        FROM library
        JOIN contents ON library.content_id = contents.id
        WHERE library.user_id=?
    """, (user_id,))

    rows = cursor.fetchall()
    conn.close()

    return [
        {
            "content_id": row[0],
            "status": row[1],
            "title": row[2],
            "cover_url": row[3]
        }
        for row in rows
    ]
