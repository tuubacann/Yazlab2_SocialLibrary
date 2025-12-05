# backend/routers/follows.py

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sqlite3
import os
from datetime import datetime, timezone, timedelta

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "database", "app.db")

router = APIRouter(prefix="/follows", tags=["Follows"])

def get_conn():
    return sqlite3.connect(DB_PATH, check_same_thread=False)

def now_tr():
    return datetime.now(timezone(timedelta(hours=3))).isoformat()

class FollowModel(BaseModel):
    follower_id: int
    following_id: int


# ---------------------------------------------------
# TAKİP ET / BIRAK (TOGGLE)
# ---------------------------------------------------
@router.post("/toggle")
def toggle_follow(data: FollowModel):
    conn = get_conn()
    cur = conn.cursor()

    if data.follower_id == data.following_id:
        raise HTTPException(400, "Kendi kendini takip edemezsin.")

    # Zaten takip ediyor mu?
    cur.execute(
        "SELECT id FROM follows WHERE follower_id=? AND following_id=?",
        (data.follower_id, data.following_id),
    )
    row = cur.fetchone()

    if row:
        # TAKİP ÇIK
        cur.execute(
            "DELETE FROM follows WHERE follower_id=? AND following_id=?",
            (data.follower_id, data.following_id),
        )

        # feed'e aktivite ekle
        cur.execute(
            """
            INSERT INTO activities (user_id, content_id, action, created_at)
            VALUES (?, NULL, ?, ?)
            """,
            (data.follower_id, "unfollow", now_tr()),
        )

        conn.commit()
        conn.close()
        return {"message": "Takipten çıkıldı."}

    else:
        # TAKİP ET
        cur.execute(
            "INSERT INTO follows (follower_id, following_id) VALUES (?, ?)",
            (data.follower_id, data.following_id),
        )

        cur.execute(
            """
            INSERT INTO activities (user_id, content_id, action, created_at)
            VALUES (?, NULL, ?, ?)
            """,
            (data.follower_id, "follow", now_tr()),
        )

        conn.commit()
        conn.close()
        return {"message": "Takip edildi."}


# ---------------------------------------------------
# KULLANICININ TAKİP ETTİKLERİ
# ---------------------------------------------------
@router.get("/following/{user_id}")
def following_list(user_id: int):
    conn = get_conn()
    cur = conn.cursor()

    cur.execute(
        "SELECT following_id FROM follows WHERE follower_id=?",
        (user_id,),
    )
    rows = cur.fetchall()
    conn.close()

    return [{"following_id": r[0]} for r in rows]


# ---------------------------------------------------
# KULLANICIYI TAKİP EDENLER
# ---------------------------------------------------
@router.get("/followers/{user_id}")
def followers_list(user_id: int):
    conn = get_conn()
    cur = conn.cursor()

    cur.execute(
        "SELECT follower_id FROM follows WHERE following_id=?",
        (user_id,),
    )
    rows = cur.fetchall()
    conn.close()

    return [{"follower_id": r[0]} for r in rows]
