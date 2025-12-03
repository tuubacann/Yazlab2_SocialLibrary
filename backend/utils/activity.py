import sqlite3
from datetime import datetime

DB_PATH = "database/app.db"


def add_activity(user_id: int, action: str, content_id: int | None = None):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute(
        """
        INSERT INTO activities (user_id, content_id, action, created_at)
        VALUES (?, ?, ?, ?)
        """,
        (user_id, content_id, action, datetime.utcnow().isoformat()),
    )

    conn.commit()
    conn.close()
