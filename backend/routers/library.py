from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sqlite3
from datetime import datetime

router = APIRouter(
    prefix="/library",
    tags=["Library"]
)

DB_PATH = "database/app.db"


class LibraryAdd(BaseModel):
    user_id: int
    content_id: int
    status: str   # watched, to_watch, read, to_read


class StatusUpdate(BaseModel):
    status: str


# ----------------------------------------------------------
# 1) KÜTÜPHANEYE EKLE
# ----------------------------------------------------------
@router.post("/add")
def add_to_library(data: LibraryAdd):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    # ❌ Kullanıcı kontrolünü kaldırıyoruz
    # cur.execute("SELECT id FROM users WHERE id=?", (data.user_id,))
    # if cur.fetchone() is None:
    #     conn.close()
    #     raise HTTPException(404, "Kullanıcı bulunamadı.")

    # İçerik var mı?
    cur.execute("SELECT id FROM contents WHERE id=?", (data.content_id,))
    if cur.fetchone() is None:
        conn.close()
        raise HTTPException(404, "İçerik bulunamadı.")

    # Aynı içerik daha önce eklenmiş mi?
    cur.execute(
        """
        SELECT id FROM library
        WHERE user_id=? AND content_id=?
        """,
        (data.user_id, data.content_id),
    )
    if cur.fetchone():
        conn.close()
        return {"message": "Zaten kütüphanede var."}

    # Kütüphaneye ekle
    cur.execute(
        """
        INSERT INTO library (user_id, content_id, status)
        VALUES (?, ?, ?)
        """,
        (data.user_id, data.content_id, data.status),
    )

    # Activity kaydı
    cur.execute(
        """
        INSERT INTO activities (user_id, content_id, action, created_at)
        VALUES (?, ?, ?, ?)
        """,
        (
            data.user_id,
            data.content_id,
            "library_add",
            datetime.utcnow().isoformat(),
        ),
    )

    conn.commit()
    conn.close()

    return {"message": "Kütüphaneye eklendi."}


# ----------------------------------------------------------
# 2) DURUM GÜNCELLE
# ----------------------------------------------------------
@router.put("/update/{user_id}/{content_id}")
def update_status(user_id: int, content_id: int, data: StatusUpdate):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    cur.execute(
        """
        UPDATE library
        SET status=?
        WHERE user_id=? AND content_id=?
        """,
        (data.status, user_id, content_id),
    )

    if cur.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Kayıt bulunamadı.")

    # Activity kaydı
    cur.execute(
        """
        INSERT INTO activities (user_id, content_id, action, created_at)
        VALUES (?, ?, ?, ?)
        """,
        (
            user_id,
            content_id,
            "library_update",
            datetime.utcnow().isoformat(),
        ),
    )

    conn.commit()
    conn.close()

    return {"message": "Durum güncellendi."}


# ----------------------------------------------------------
# 3) KULLANICININ KÜTÜPHANESİ
# ----------------------------------------------------------
@router.get("/{user_id}")
def get_library(user_id: int):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    cur.execute(
        """
        SELECT 
            l.id,
            c.id,
            c.type,
            c.title,
            c.year,
            c.cover_url,
            l.status
        FROM library l
        JOIN contents c ON c.id = l.content_id
        WHERE l.user_id=?
        """,
        (user_id,),
    )

    rows = cur.fetchall()
    conn.close()

    return [
        {
            "library_id": row[0],
            "content_id": row[1],
            "type": row[2],
            "title": row[3],
            "year": row[4],
            "cover_url": row[5],
            "status": row[6],
        }
        for row in rows
    ]
