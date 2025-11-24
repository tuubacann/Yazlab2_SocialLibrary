from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sqlite3

router = APIRouter(
    prefix="/library",
    tags=["Library"]
)

# ----------------------------
# Pydantic Model
# ----------------------------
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
    cur = conn.cursor()

    # Kullanıcı var mı?
    cur.execute("SELECT id FROM users WHERE id=?", (data.user_id,))
    if cur.fetchone() is None:
        conn.close()
        raise HTTPException(404, "Kullanıcı bulunamadı.")

    # İçerik var mı?
    cur.execute("SELECT id FROM contents WHERE id=?", (data.content_id,))
    if cur.fetchone() is None:
        conn.close()
        raise HTTPException(404, "İçerik bulunamadı.")

    # Aynı içerik daha önce eklenmiş mi?
    cur.execute("""
        SELECT id FROM library
        WHERE user_id=? AND content_id=?
    """, (data.user_id, data.content_id))
    if cur.fetchone():
        conn.close()
        return {"message": "Zaten kütüphanede var."}

    # Ekleme işlemi
    cur.execute("""
        INSERT INTO library (user_id, content_id, status)
        VALUES (?, ?, ?)
    """, (data.user_id, data.content_id, data.status))

    conn.commit()
    conn.close()

    return {"message": "Kütüphaneye eklendi."}


# ----------------------------
# Durum Güncelleme
# ----------------------------
@router.put("/update/{user_id}/{content_id}")
def update_status(user_id: int, content_id: int, status: str):
    conn = sqlite3.connect("database/app.db")
    cur = conn.cursor()

    cur.execute("""
        UPDATE library
        SET status=?
        WHERE user_id=? AND content_id=?
    """, (status, user_id, content_id))

    if cur.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Kayıt bulunamadı.")

    conn.commit()
    conn.close()

    return {"message": "Durum güncellendi."}


# ----------------------------
# Kullanıcının Kütüphanesini Listele
# ----------------------------
@router.get("/{user_id}")
def get_library(user_id: int):
    conn = sqlite3.connect("database/app.db")
    cur = conn.cursor()

    cur.execute("""
        SELECT library.content_id, library.status,
               contents.title, contents.cover_url
        FROM library
        JOIN contents ON library.content_id = contents.id
        WHERE library.user_id=?
    """, (user_id,))

    rows = cur.fetchall()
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
