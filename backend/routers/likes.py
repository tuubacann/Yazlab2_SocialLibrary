# backend/routers/likes.py

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
import sqlite3
import os
from datetime import datetime, timezone, timedelta

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "database", "app.db")

router = APIRouter(prefix="/likes", tags=["Likes"])


class LikeModel(BaseModel):
    user_id: int
    content_id: int


def get_conn():
    return sqlite3.connect(DB_PATH, check_same_thread=False)


def log(msg):
    print(f"[LIKES LOG] {msg}")


# ----------------------------------------------------
# TÜRKİYE SAATİ HELPER
# ----------------------------------------------------
def now_tr() -> str:
    """Türkiye saatine göre ISO datetime döner."""
    return datetime.now(timezone(timedelta(hours=3))).isoformat()


# ----------------------------------------------------
# BEĞENİ EKLE
# ----------------------------------------------------
@router.post("/add")
def add_like(data: LikeModel, request: Request):
    log(f"ADD LIKE → user_id={data.user_id}, content_id={data.content_id}")
    log(f"PATH: {request.url.path}")

    conn = get_conn()
    cur = conn.cursor()

    now = now_tr()  # 🔹 BURADA TANIMLADIK

    # Kullanıcı var mı?
    cur.execute("SELECT id FROM users WHERE id=?", (data.user_id,))
    if cur.fetchone() is None:
        log("❌ Kullanıcı bulunamadı")
        raise HTTPException(404, "Kullanıcı bulunamadı")

    # İçerik var mı?
    cur.execute("SELECT id FROM contents WHERE id=?", (data.content_id,))
    if cur.fetchone() is None:
        log("❌ İçerik bulunamadı")
        raise HTTPException(404, "İçerik bulunamadı")

    # Zaten beğenmiş mi?
    cur.execute(
        "SELECT id FROM likes WHERE user_id=? AND content_id=?",
        (data.user_id, data.content_id),
    )
    if cur.fetchone():
        log("ℹ️ Kullanıcı zaten beğenmiş")
        return {"message": "Zaten beğenilmiş"}

    log("👍 Beğeni veritabanına ekleniyor...")

    # BEĞENİ EKLEME
    cur.execute(
        "INSERT INTO likes (user_id, content_id, created_at) VALUES (?, ?, ?)",
        (data.user_id, data.content_id, now),
    )

    # FEED İÇİN ACTIVITY EKLEME
    cur.execute(
        "INSERT INTO activities (user_id, content_id, action, created_at) VALUES (?, ?, ?, ?)",
        (data.user_id, data.content_id, "like_add", now),
    )

    conn.commit()
    conn.close()

    log("✅ Beğeni başarıyla eklendi!")
    return {"message": "Beğeni eklendi"}


# ----------------------------------------------------
# BEĞENİ KALDIR
# ----------------------------------------------------
@router.delete("/remove")
def remove_like(data: LikeModel, request: Request):
    log(f"REMOVE LIKE → user_id={data.user_id}, content_id={data.content_id}")
    log(f"PATH: {request.url.path}")

    conn = get_conn()
    cur = conn.cursor()

    now = now_tr()  # 🔹 BURADA DA TANIMLADIK

    # BEĞENİ SİLME
    cur.execute(
        "DELETE FROM likes WHERE user_id=? AND content_id=?",
        (data.user_id, data.content_id),
    )

    if cur.rowcount == 0:
        log("❌ Beğeni bulunamadı")
        raise HTTPException(404, "Beğeni bulunamadı")

    # FEED’E ACTIVITY EKLE
    cur.execute(
        "INSERT INTO activities (user_id, content_id, action, created_at) VALUES (?, ?, ?, ?)",
        (data.user_id, data.content_id, "like_remove", now),
    )

    conn.commit()
    conn.close()

    log("🗑️ Beğeni kaldırıldı!")
    return {"message": "Beğeni kaldırıldı"}


# ----------------------------------------------------
# BEĞENİ SAYISI
# ----------------------------------------------------
@router.get("/count/{content_id}")
def like_count(content_id: int):
    log(f"COUNT → content_id={content_id}")

    conn = get_conn()
    cur = conn.cursor()

    cur.execute("SELECT COUNT(*) FROM likes WHERE content_id=?", (content_id,))
    count = cur.fetchone()[0]

    conn.close()
    log(f"📊 Beğeni sayısı: {count}")
    return {"content_id": content_id, "like_count": count}


# ----------------------------------------------------
# KULLANICININ BEĞENDİKLERİ
# ----------------------------------------------------
@router.get("/user/{user_id}")
def liked_contents(user_id: int):
    log(f"USER LIKE LIST → user_id={user_id}")

    conn = get_conn()
    cur = conn.cursor()

    cur.execute("SELECT content_id FROM likes WHERE user_id=?", (user_id,))
    rows = cur.fetchall()

    conn.close()
    log(f"📦 Kullanıcının beğendiği içerikler: {rows}")

    return [{"content_id": r[0]} for r in rows]
