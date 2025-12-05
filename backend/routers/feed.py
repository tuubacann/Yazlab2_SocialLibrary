from fastapi import APIRouter, HTTPException
import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "database", "app.db")

router = APIRouter(prefix="/feed", tags=["Feed"])


def get_conn():
    return sqlite3.connect(DB_PATH, check_same_thread=False)


# --------------------------------------------------
# Activity satırını dict'e çevirme
# --------------------------------------------------
def format_activity_row(r):
    return {
        "activity_id": r[0],      # 0
        "actor_id": r[1],         # 1
        "username": r[2],         # 2
        "content_id": r[3],       # 3
        "title": r[4],            # 4
        "cover_url": r[5],        # 5
        "type": r[6],             # 6
        "year": r[7],             # 7
        "action": r[8],           # 8
        "created_at": r[9],       # 9
        "like_count": r[10],      # 10
        "user_liked": bool(r[11]),    # 11
        "is_following": bool(r[12]),  # 12
        "profile_image": r[13]        # 13 ⭐ EKLENDİ
    }


# -----------------------------------------------------------
# Ortak SELECT fragment (profile_image eklendi)
# -----------------------------------------------------------

SELECT_BASE = """
    SELECT 
        a.id,               -- 0 activity_id
        a.user_id,          -- 1 actor_id
        u.username,         -- 2 username
        c.id,               -- 3 content_id
        c.title,            -- 4
        c.cover_url,        -- 5
        c.type,             -- 6
        c.year,             -- 7
        a.action,           -- 8
        a.created_at,       -- 9

        -- activity toplam beğeni
        (SELECT COUNT(*) 
         FROM activity_likes al 
         WHERE al.activity_id = a.id) AS like_count,              -- 10

        -- bu kullanıcı beğenmiş mi?
        (SELECT 1 
         FROM activity_likes al 
         WHERE al.activity_id = a.id 
         AND al.user_id = ?) AS user_liked,                      -- 11

        -- bu kullanıcı aktörü takip ediyor mu?
        (SELECT 1 
         FROM follows f 
         WHERE f.follower_id = ? 
         AND f.following_id = a.user_id) AS is_following,        -- 12

        u.profile_image     -- 13 ⭐ PROFİL FOTO EKLENDİ
"""


# -----------------------------------------------------------
# GLOBAL FEED
# -----------------------------------------------------------

@router.get("/global")
def global_feed(user_id: int = 0, limit: int = 50):
    try:
        conn = get_conn()
        cur = conn.cursor()

        query = SELECT_BASE + """
            FROM activities a
            LEFT JOIN users u ON u.id = a.user_id
            LEFT JOIN contents c ON c.id = a.content_id
            ORDER BY a.created_at DESC
            LIMIT ?
        """

        cur.execute(query, (user_id, user_id, limit))
        rows = cur.fetchall()

        return [format_activity_row(r) for r in rows]

    except Exception as e:
        raise HTTPException(500, str(e))
    finally:
        conn.close()


# -----------------------------------------------------------
# TAKİP ETTİKLERİM FEED
# -----------------------------------------------------------

@router.get("/following/{user_id}")
def following_feed(user_id: int, limit: int = 50):
    try:
        conn = get_conn()
        cur = conn.cursor()

        query = SELECT_BASE + """
            FROM activities a
            JOIN follows f ON f.following_id = a.user_id
            LEFT JOIN users u ON u.id = a.user_id
            LEFT JOIN contents c ON c.id = a.content_id
            WHERE f.follower_id = ?
            ORDER BY a.created_at DESC
            LIMIT ?
        """

        cur.execute(query, (
            user_id,  # user_liked
            user_id,  # is_following
            user_id,  # where f.follower_id = ?
            limit
        ))

        rows = cur.fetchall()
        return [format_activity_row(r) for r in rows]

    except Exception as e:
        raise HTTPException(500, str(e))
    finally:
        conn.close()


# -----------------------------------------------------------
# BENİM FEEDİM
# -----------------------------------------------------------

@router.get("/me/{user_id}")
def my_feed(user_id: int, limit: int = 50):
    try:
        conn = get_conn()
        cur = conn.cursor()

        query = SELECT_BASE + """
            FROM activities a
            LEFT JOIN users u ON u.id = a.user_id
            LEFT JOIN contents c ON c.id = a.content_id
            WHERE a.user_id = ?
            ORDER BY a.created_at DESC
            LIMIT ?
        """

        cur.execute(query, (
            user_id,  # user_liked
            user_id,  # is_following
            user_id,  # where a.user_id = ?
            limit
        ))

        rows = cur.fetchall()
        return [format_activity_row(r) for r in rows]

    except Exception as e:
        raise HTTPException(500, str(e))
    finally:
        conn.close()
