# backend/routers/extra_migration.py
import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "database", "app.db")


conn = sqlite3.connect(DB_PATH)
cur = conn.cursor()

try:
    cur.execute("ALTER TABLE activities ADD COLUMN target_user_id INTEGER;")
    conn.commit()
    print("target_user_id başarıyla eklendi.")
except Exception as e:
    print("Hata veya sütun zaten vardı:", e)

conn.close()
