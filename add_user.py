import sqlite3
import os

DB_PATH = os.path.join("backend", "database", "app.db")

conn = sqlite3.connect(DB_PATH)
cur = conn.cursor()

cur.execute("""
INSERT INTO users (id, username, email, password)
VALUES (?, ?, ?, ?)
""", (3, "test", "test@mail.com", "1234"))

conn.commit()
conn.close()

print("Kullanıcı eklendi!")
