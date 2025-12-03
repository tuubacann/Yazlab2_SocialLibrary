import sqlite3
import os

# ============================================
# DOĞRU DATABASE PATH
# Çalışma dizini proje kökü olduğu için:
# backend/main.py çalıştırıldığında burayı görür.
# ============================================
DB_PATH = "database/app.db"

def create_tables():
    # database klasörü yoksa oluştur
    os.makedirs("database", exist_ok=True)

    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    # -----------------------------------
    # USERS
    # -----------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            avatar TEXT,
            bio TEXT
        );
    """)

    # -----------------------------------
    # FOLLOWS
    # -----------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS follows (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            follower_id INTEGER NOT NULL,
            following_id INTEGER NOT NULL,
            FOREIGN KEY(follower_id) REFERENCES users(id),
            FOREIGN KEY(following_id) REFERENCES users(id)
        );
    """)

    # -----------------------------------
    # CONTENTS
    # -----------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS contents (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            external_id TEXT,
            type TEXT,
            title TEXT,
            description TEXT,
            year INTEGER,
            cover_url TEXT
        );
    """)

    # -----------------------------------
    # LIBRARY
    # -----------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS library (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            content_id INTEGER NOT NULL,
            status TEXT NOT NULL,
            FOREIGN KEY(user_id) REFERENCES users(id),
            FOREIGN KEY(content_id) REFERENCES contents(id)
        );
    """)

    # -----------------------------------
    # REVIEWS
    # -----------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS reviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            content_id INTEGER NOT NULL,
            rating INTEGER,
            comment TEXT,
            created_at TEXT,
            FOREIGN KEY(user_id) REFERENCES users(id),
            FOREIGN KEY(content_id) REFERENCES contents(id)
        );
    """)

    # -----------------------------------
    # LIKES
    # -----------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS likes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            content_id INTEGER NOT NULL,
            created_at TEXT,
            UNIQUE(user_id, content_id),
            FOREIGN KEY(user_id) REFERENCES users(id),
            FOREIGN KEY(content_id) REFERENCES contents(id)
        );
    """)

    # -----------------------------------
    # ACTIVITIES
    # -----------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS activities (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            content_id INTEGER,
            action TEXT NOT NULL,
            created_at TEXT,
            FOREIGN KEY(user_id) REFERENCES users(id),
            FOREIGN KEY(content_id) REFERENCES contents(id)
        );
    """)

    conn.commit()
    conn.close()


if __name__ == "__main__":
    create_tables()
