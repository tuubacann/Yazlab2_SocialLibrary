from fastapi import APIRouter, HTTPException
import sqlite3, os
from datetime import datetime

router = APIRouter(prefix="/activity-comment-likes", tags=["Comment Likes"])

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "database", "app.db")


def get_conn():
    return sqlite3.connect(DB_PATH, check_same_thread=False)


# ---------------------------------------------------------
# ⭐ YORUM BEĞENME / BEĞENİYİ GERİ ALMA
# ---------------------------------------------------------
@router.post("/toggle")
def toggle_comment_like(user_id: int, comment_id: int):
    try:
        conn = get_conn()
        cur = conn.cursor()

        # daha önce beğenmiş mi?
        cur.execute(
            "SELECT id FROM activity_comment_likes WHERE user_id=? AND comment_id=?",
            (user_id, comment_id)
        )
        row = cur.fetchone()

        now = datetime.utcnow().isoformat()

        if row:
            # beğeniyi sil
            cur.execute("DELETE FROM activity_comment_likes WHERE id=?", (row[0],))
            conn.commit()
            return {"liked": False}
        else:
            # beğeni ekle
            cur.execute(
                """
                INSERT INTO activity_comment_likes (user_id, comment_id, created_at)
                VALUES (?, ?, ?)
                """,
                (user_id, comment_id, now)
            )
            conn.commit()
            return {"liked": True}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        conn.close()
