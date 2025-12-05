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


# ---------------------------------------------------
# MODEL
# ---------------------------------------------------
class FollowModel(BaseModel):
    follower_id: int   # Takip eden kişi
    following_id: int  # Takip edilen kişi


# ---------------------------------------------------
# TAKİP ET / TAKİPTEN ÇIK (TOGGLE)
# ---------------------------------------------------
@router.post("/toggle")
def toggle_follow(data: FollowModel):
    conn = get_conn()
    cur = conn.cursor()

    follower = data.follower_id     # Takip eden
    following = data.following_id   # Takip edilen

    # Kendini takip edemez
    if follower == following:
        raise HTTPException(400, "Kendi kendini takip edemezsin.")

    # Zaten takip ediyor mu?
    cur.execute(
        "SELECT id FROM follows WHERE follower_id=? AND following_id=?",
        (follower, following),
    )
    row = cur.fetchone()

    if row:
        # ======================
        # 🚨 TAKİPTEN ÇIK
        # ======================
        cur.execute(
            "DELETE FROM follows WHERE follower_id=? AND following_id=?",
            (follower, following),
        )

        # FEED ACTIVITY → DOĞRU
        cur.execute(
            """
            INSERT INTO activities (user_id, target_user_id, action, created_at, content_id)
            VALUES (?, ?, ?, ?, NULL)
            """,
            (follower, following, "unfollow", now_tr()),
        )

        conn.commit()
        conn.close()
        return {"message": "Takipten çıkıldı."}

    else:
        # ======================
        # ✅ TAKİP ET
        # ======================
        cur.execute(
            "INSERT INTO follows (follower_id, following_id) VALUES (?, ?)",
            (follower, following),
        )

        # FEED ACTIVITY → DOĞRU
        cur.execute(
            """
            INSERT INTO activities (user_id, target_user_id, action, created_at, content_id)
            VALUES (?, ?, ?, ?, NULL)
            """,
            (follower, following, "follow", now_tr()),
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

    cur.execute("""
        SELECT users.id, users.username, users.avatar
        FROM follows
        JOIN users ON follows.following_id = users.id
        WHERE follows.follower_id=?
    """, (user_id,))

    rows = cur.fetchall()
    conn.close()

    return [
        {"id": r[0], "username": r[1], "avatar": r[2]}
        for r in rows
    ]


# ---------------------------------------------------
# KULLANICIYI TAKİP EDENLER
# ---------------------------------------------------
@router.get("/followers/{user_id}")
def followers_list(user_id: int):
    conn = get_conn()
    cur = conn.cursor()

    cur.execute("""
        SELECT users.id, users.username, users.avatar
        FROM follows
        JOIN users ON follows.follower_id = users.id
        WHERE follows.following_id=?
    """, (user_id,))

    rows = cur.fetchall()
    conn.close()

    return [
        {"id": r[0], "username": r[1], "avatar": r[2]}
        for r in rows
    ]
