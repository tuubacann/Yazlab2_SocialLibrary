import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "database", "app.db")

conn = sqlite3.connect(DB_PATH)
cur = conn.cursor()

print("➡ Ek tablolar oluşturuluyor...")

# ---------------------------------------------------
# 1) ACTIVITY LIKES
# ---------------------------------------------------
cur.execute("""
CREATE TABLE IF NOT EXISTS activity_likes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    activity_id INTEGER NOT NULL,
    created_at TEXT NOT NULL
);
""")

# ---------------------------------------------------
# 2) ACTIVITY COMMENTS
# ---------------------------------------------------
cur.execute("""
CREATE TABLE IF NOT EXISTS activity_comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    activity_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    comment TEXT NOT NULL,
    created_at TEXT NOT NULL,
    reply_to INTEGER,   -- Reply sistemi için
    FOREIGN KEY(activity_id) REFERENCES activities(id),
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(reply_to) REFERENCES activity_comments(id)
);
""")

# ---------------------------------------------------
# 3) COMMENT LIKES
# ---------------------------------------------------
cur.execute("""
CREATE TABLE IF NOT EXISTS activity_comment_likes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    comment_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY(comment_id) REFERENCES activity_comments(id),
    FOREIGN KEY(user_id) REFERENCES users(id)
);
""")

print("➡ reply_to sütunu kontrol ediliyor...")

# ---------------------------------------------------
# 🔥 reply_to sütunu YOKSA ekle (SQLite güvenli)
# ---------------------------------------------------
cur.execute("""
SELECT name FROM pragma_table_info('activity_comments') WHERE name='reply_to';
""")
has_reply_to = cur.fetchone()

if not has_reply_to:
    print("➡ reply_to sütunu eksik, ekleniyor...")
    cur.execute("ALTER TABLE activity_comments ADD COLUMN reply_to INTEGER;")
else:
    print("✔ reply_to sütunu zaten var, eklenmedi.")

conn.commit()
conn.close()

print("✅ Yeni tablolar başarıyla oluşturuldu!")
