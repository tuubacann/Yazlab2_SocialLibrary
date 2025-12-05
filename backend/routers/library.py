# backend/routers/library.py

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sqlite3
import os
from datetime import datetime, timedelta, timezone

# -------------------------------------------------------
# VERİTABANI YOLU
# -------------------------------------------------------
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "database", "app.db")

router = APIRouter(
    prefix="/library",
    tags=["Library"],
)

# -------------------------------------------------------
# MODELLER
# -------------------------------------------------------
class LibraryAdd(BaseModel):
    user_id: int
    content_id: int
    status: str      # watched, to_watch, read, to_read

class StatusUpdate(BaseModel):
    status: str

class LibraryRemove(BaseModel):
    user_id: int
    content_id: int

# -------------------------------------------------------
# DB BAĞLANTISI
# -------------------------------------------------------
def get_conn():
    return sqlite3.connect(DB_PATH, check_same_thread=False)

# -------------------------------------------------------
# TÜRKİYE SAATİ
# -------------------------------------------------------
def now_tr():
    return datetime.now(timezone(timedelta(hours=3))).isoformat()

# -------------------------------------------------------
# 1) KÜTÜPHANEYE EKLE / GÜNCELLE
# -------------------------------------------------------
@router.post("/add")
def add_to_library(data: LibraryAdd):
    conn = get_conn()
    cur = conn.cursor()

    try:
        # İçerik var mı?
        cur.execute("SELECT id FROM contents WHERE id=?", (data.content_id,))
        if cur.fetchone() is None:
            raise HTTPException(404, "İçerik bulunamadı.")

        # Önceden eklenmiş mi?
        cur.execute(
            "SELECT id FROM library WHERE user_id=? AND content_id=?",
            (data.user_id, data.content_id),
        )
        row = cur.fetchone()

        if row:
            # Güncelle
            cur.execute(
                "UPDATE library SET status=? WHERE id=?",
                (data.status, row[0]),
            )
            action = "library_update"
        else:
            # Yeni ekle
            cur.execute(
                "INSERT INTO library (user_id, content_id, status) VALUES (?, ?, ?)",
                (data.user_id, data.content_id, data.status),
            )
            action = "library_add"

        # Aktivite ekle
        cur.execute(
            """
            INSERT INTO activities (user_id, content_id, action, created_at)
            VALUES (?, ?, ?, ?)
            """,
            (data.user_id, data.content_id, action, now_tr()),
        )

        conn.commit()
        return {"message": "Kütüphane güncellendi."}

    finally:
        conn.close()

# -------------------------------------------------------
# 2) DURUM GÜNCELLE
# -------------------------------------------------------
@router.put("/update/{user_id}/{content_id}")
def update_status(user_id: int, content_id: int, data: StatusUpdate):
    conn = get_conn()
    cur = conn.cursor()

    try:
        cur.execute(
            "UPDATE library SET status=? WHERE user_id=? AND content_id=?",
            (data.status, user_id, content_id),
        )

        if cur.rowcount == 0:
            raise HTTPException(404, "Kayıt bulunamadı.")

        # Aktivite ekle
        cur.execute(
            """
            INSERT INTO activities (user_id, content_id, action, created_at)
            VALUES (?, ?, ?, ?)
            """,
            (user_id, content_id, "library_update", now_tr()),
        )

        conn.commit()
        return {"message": "Durum güncellendi."}

    finally:
        conn.close()

# -------------------------------------------------------
# 3) KÜTÜPHANEDEN KALDIR
# -------------------------------------------------------
@router.delete("/remove")
def remove_from_library(data: LibraryRemove):
    conn = get_conn()
    cur = conn.cursor()

    try:
        cur.execute(
            "DELETE FROM library WHERE user_id=? AND content_id=?",
            (data.user_id, data.content_id),
        )

        if cur.rowcount == 0:
            raise HTTPException(404, "Kayıt bulunamadı.")

        # Aktivite ekle
        cur.execute(
            """
            INSERT INTO activities (user_id, content_id, action, created_at)
            VALUES (?, ?, ?, ?)
            """,
            (data.user_id, data.content_id, "library_remove", now_tr()),
        )

        conn.commit()
        return {"message": "Kayıt kütüphaneden silindi."}

    finally:
        conn.close()

# -------------------------------------------------------
# 4) KULLANICININ KÜTÜPHANESİ
# -------------------------------------------------------
@router.get("/{user_id}")
def get_library(user_id: int):
    conn = get_conn()
    cur = conn.cursor()

    try:
        cur.execute(
            """
            SELECT 
                l.id,
                c.id,
                c.type,
                c.title,
                c.year,
                c.cover_url,
                l.status,
                EXISTS(
                    SELECT 1 FROM likes 
                    WHERE likes.user_id = l.user_id
                      AND likes.content_id = l.content_id
                ) AS is_liked
            FROM library l
            JOIN contents c ON c.id = l.content_id
            WHERE l.user_id=?
            ORDER BY l.id DESC
            """,
            (user_id,),
        )

        rows = cur.fetchall()

        return [
            {
                "library_id": row[0],
                "content_id": row[1],
                "type": row[2],
                "title": row[3],
                "year": row[4],
                "cover_url": row[5],
                "status": row[6],
                "is_liked": bool(row[7]),
            }
            for row in rows
        ]

    finally:
        conn.close()
