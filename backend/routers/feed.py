from fastapi import APIRouter, HTTPException
import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "database", "app.db")

router = APIRouter(prefix="/feed", tags=["Feed"])


def get_conn():
    return sqlite3.connect(DB_PATH, check_same_thread=False)


# ---------------------------------------------
# ORTAK SATIR → Row'u dict formatına çevirme
# ---------------------------------------------
def format_activity_row(r, user_id):
    return {
        "activity_id": r[0],
        "username": r[1],
        "content_id": r[2],
        "title": r[3],
        "cover_url": r[4],
        "type": r[5],
        "year": r[6],
        "action": r[7],
        "created_at": r[8],
        "like_count": r[9],
        "user_liked": bool(r[10]),
    }


# ---------------------------------------------
# GLOBAL FEED
# ---------------------------------------------
@router.get("/global")
def global_feed(user_id: int = 0, limit: int = 50):
    try:
        conn = get_conn()
        cur = conn.cursor()

        cur.execute(
            f"""
            SELECT 
                a.id,
                u.username,
                c.id,
                c.title,
                c.cover_url,
                c.type,
                c.year,
                a.action,
                a.created_at,
                
                -- 🌟 Aktivite toplam beğeni sayısı
                (SELECT COUNT(*) FROM activity_likes al 
                 WHERE al.activity_id = a.id) AS like_count,

                -- 🌟 Bu kullanıcı bu aktiviteyi beğenmiş mi?
                (SELECT 1 FROM activity_likes al 
                 WHERE al.activity_id = a.id AND al.user_id = ?) AS user_liked

            FROM activities a
            LEFT JOIN users u ON u.id = a.user_id
            LEFT JOIN contents c ON c.id = a.content_id
            ORDER BY a.created_at DESC
            LIMIT ?
            """,
            (user_id, limit),
        )

        rows = cur.fetchall()
        return [format_activity_row(r, user_id) for r in rows]

    except Exception as e:
        raise HTTPException(500, str(e))
    finally:
        conn.close()


# ---------------------------------------------
# TAKİP ETTİKLERİM
# ---------------------------------------------
@router.get("/following/{user_id}")
def following_feed(user_id: int, limit: int = 50):
    try:
        conn = get_conn()
        cur = conn.cursor()

        cur.execute(
            f"""
            SELECT 
                a.id,
                u.username,
                c.id,
                c.title,
                c.cover_url,
                c.type,
                c.year,
                a.action,
                a.created_at,

                (SELECT COUNT(*) FROM activity_likes al 
                 WHERE al.activity_id = a.id) AS like_count,

                (SELECT 1 FROM activity_likes al 
                 WHERE al.activity_id = a.id AND al.user_id = ?) AS user_liked

            FROM activities a
            JOIN follows f ON f.following_id = a.user_id
            LEFT JOIN users u ON u.id = a.user_id
            LEFT JOIN contents c ON c.id = a.content_id
            WHERE f.follower_id = ?
            ORDER BY a.created_at DESC
            LIMIT ?
            """,
            (user_id, user_id, limit),
        )

        rows = cur.fetchall()
        return [format_activity_row(r, user_id) for r in rows]

    except Exception as e:
        raise HTTPException(500, str(e))
    finally:
        conn.close()


# ---------------------------------------------
# BENİM AKTİVİTELERİM
# ---------------------------------------------
@router.get("/me/{user_id}")
def my_feed(user_id: int, limit: int = 50):
    try:
        conn = get_conn()
        cur = conn.cursor()

        cur.execute(
            f"""
            SELECT 
                a.id,
                u.username,
                c.id,
                c.title,
                c.cover_url,
                c.type,
                c.year,
                a.action,
                a.created_at,

                (SELECT COUNT(*) FROM activity_likes al 
                 WHERE al.activity_id = a.id) AS like_count,

                (SELECT 1 FROM activity_likes al 
                 WHERE al.activity_id = a.id AND al.user_id = ?) AS user_liked

            FROM activities a
            LEFT JOIN users u ON u.id = a.user_id
            LEFT JOIN contents c ON c.id = a.content_id
            WHERE a.user_id = ?
            ORDER BY a.created_at DESC
            LIMIT ?
            """,
            (user_id, user_id, limit),
        )

        rows = cur.fetchall()
        return [format_activity_row(r, user_id) for r in rows]

    except Exception as e:
        raise HTTPException(500, str(e))
    finally:
        conn.close()
