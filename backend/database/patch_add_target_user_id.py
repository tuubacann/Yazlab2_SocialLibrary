import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "app.db")
conn = sqlite3.connect(DB_PATH)
cur = conn.cursor()

try:
    cur.execute("ALTER TABLE activities ADD COLUMN target_user_id INTEGER;")
    print("target_user_id sütunu başarıyla eklendi.")
except Exception as e:
    print("Hata (muhtemelen zaten ekli):", e)

conn.commit()
conn.close()
