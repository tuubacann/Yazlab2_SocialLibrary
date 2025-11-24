from fastapi import APIRouter
import sqlite3

router = APIRouter(
    prefix="/feed",
    tags=["Feed"]
)

DB_PATH = "database/app.db"


@router.get("/ping")
def feed_ping():
    return {"message": "feed router is working"}


# ----------------------------
# Global Feed (Herkesin aktiviteleri)
# ----------------------------
@router.get("/global")
def global_feed(limit: int = 50):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    cur.execute("""
        SELECT activities.id,
               activities.user_id,
               users.username,
               activities.content_id,
               contents.title,
               activities.action,
               activities.created_at
        FROM activities
        LEFT JOIN users ON users.id = activities.user_id
        LEFT JOIN contents ON contents.id = activities.content_id
        ORDER BY activities.created_at DESC
        LIMIT ?
    """, (limit,))

    rows = cur.fetchall()
    conn.close()

    return [
        {
            "activity_id": r[0],
            "user_id": r[1],
            "username": r[2],
            "content_id": r[3],
            "content_title": r[4],
            "action": r[5],
            "created_at": r[6]
        }
        for r in rows
    ]


# ----------------------------
# Belirli kullanıcının aktiviteleri
# ----------------------------
@router.get("/user/{user_id}")
def user_feed(user_id: int, limit: int = 50):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    cur.execute("""
        SELECT activities.id,
               activities.user_id,
               users.username,
               activities.content_id,
               contents.title,
               activities.action,
               activities.created_at
        FROM activities
        LEFT JOIN users ON users.id = activities.user_id
        LEFT JOIN contents ON contents.id = activities.content_id
        WHERE activities.user_id=?
        ORDER BY activities.created_at DESC
        LIMIT ?
    """, (user_id, limit))

    rows = cur.fetchall()
    conn.close()

    return [
        {
            "activity_id": r[0],
            "user_id": r[1],
            "username": r[2],
            "content_id": r[3],
            "content_title": r[4],
            "action": r[5],
            "created_at": r[6]
        }
        for r in rows
    ]


# ----------------------------
# Takip ettiklerinin aktiviteleri
# ----------------------------
@router.get("/following/{user_id}")
def following_feed(user_id: int, limit: int = 50):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    cur.execute("""
        SELECT activities.id,
               activities.user_id,
               u.username,
               activities.content_id,
               c.title,
               activities.action,
               activities.created_at
        FROM activities
        JOIN follows ON activities.user_id = follows.following_id
        JOIN users AS u ON u.id = activities.user_id
        LEFT JOIN contents AS c ON c.id = activities.content_id
        WHERE follows.follower_id=?
        ORDER BY activities.created_at DESC
        LIMIT ?
    """, (user_id, limit))

    rows = cur.fetchall()
    conn.close()

    return [
        {
            "activity_id": r[0],
            "user_id": r[1],
            "username": r[2],
            "content_id": r[3],
            "content_title": r[4],
            "action": r[5],
            "created_at": r[6]
        }
        for r in rows
    ]
