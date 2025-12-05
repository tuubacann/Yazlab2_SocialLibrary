from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sqlite3, os
from datetime import datetime

router = APIRouter(prefix="/activity-comments", tags=["Activity Comments"])

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "database", "app.db")


def get_conn():
    return sqlite3.connect(DB_PATH, check_same_thread=False)


# -----------------------------------------------------
# BODY MODEL
# -----------------------------------------------------
class CommentCreate(BaseModel):
    activity_id: int
    user_id: int
    comment: str
    reply_to: int | None = None


# -----------------------------------------------------
# ⭐ YORUM EKLE
# -----------------------------------------------------
@router.post("/add")
def add_comment(data: CommentCreate):
    try:
        conn = get_conn()
        cur = conn.cursor()

        now = datetime.utcnow().isoformat()

        cur.execute(
            """
            INSERT INTO activity_comments (activity_id, user_id, comment, created_at, reply_to)
            VALUES (?, ?, ?, ?, ?)
            """,
            (data.activity_id, data.user_id, data.comment, now, data.reply_to),
        )

        conn.commit()
        return {"message": "Comment added"}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        conn.close()


# -----------------------------------------------------
# ⭐ YORUMLARI LİSTELE (user_id zorunlu!)
# -----------------------------------------------------
@router.get("/{activity_id}")
def list_comments(activity_id: int, user_id: int):
    try:
        conn = get_conn()
        conn.row_factory = sqlite3.Row
        cur = conn.cursor()

        cur.execute(
            """
            SELECT 
                c.id,
                c.comment,
                c.user_id,
                u.username,
                c.created_at,
                c.reply_to,

                -- toplam beğeni
                (SELECT COUNT(*) FROM activity_comment_likes l WHERE l.comment_id = c.id) AS like_count,

                -- bu kullanıcı beğenmiş mi (DÜZELTİLMİŞ)
                (SELECT COUNT(*) FROM activity_comment_likes l 
                 WHERE l.comment_id = c.id AND l.user_id = ?) AS user_liked

            FROM activity_comments c
            LEFT JOIN users u ON u.id = c.user_id
            WHERE c.activity_id = ?
            ORDER BY c.created_at ASC
            """,
            (user_id, activity_id)
        )

        return [dict(row) for row in cur.fetchall()]

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        conn.close()


# -----------------------------------------------------
# ⭐ YORUM SİL
# -----------------------------------------------------
@router.delete("/delete/{comment_id}")
def delete_comment(comment_id: int, user_id: int):
    try:
        conn = get_conn()
        cur = conn.cursor()

        cur.execute(
            "DELETE FROM activity_comments WHERE id=? AND user_id=?",
            (comment_id, user_id),
        )

        conn.commit()
        return {"deleted": True}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        conn.close()
