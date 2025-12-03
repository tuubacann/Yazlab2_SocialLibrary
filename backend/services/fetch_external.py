import requests
import sqlite3
from backend.models import DB_PATH

TMDB_KEY = "YOUR_TMDB_API_KEY"

def get_conn():
    return sqlite3.connect(DB_PATH)


# ------------------------------
# 80 POPÜLER FİLMİ ÇEK
# ------------------------------
def fetch_movies():
    url = f"https://api.themoviedb.org/3/movie/popular?api_key={TMDB_KEY}&language=tr-TR&page=1"
    res = requests.get(url).json()

    movies = res["results"][:80]

    conn = get_conn()
    cur = conn.cursor()

    for m in movies:
        cur.execute("""
            INSERT OR IGNORE INTO contents (external_id, type, title, description, year, cover_url)
            VALUES (?, 'movie', ?, ?, ?, ?)
        """, (
            m["id"],
            m["title"],
            m.get("overview", ""),
            m.get("release_date", "")[:4],
            f"https://image.tmdb.org/t/p/w500{m['poster_path']}" if m["poster_path"] else None
        ))

    conn.commit()
    conn.close()


# ------------------------------
# 80 KİTABI GOOGLE BOOKS’TAN ÇEK
# ------------------------------
def fetch_books():
    url = "https://www.googleapis.com/books/v1/volumes?q=novel&langRestrict=tr&maxResults=40"
    res = requests.get(url).json()

    items = res.get("items", [])

    conn = get_conn()
    cur = conn.cursor()

    for b in items[:80]:
        info = b["volumeInfo"]

        cur.execute("""
            INSERT OR IGNORE INTO contents (external_id, type, title, description, year, cover_url)
            VALUES (?, 'book', ?, ?, ?, ?)
        """, (
            b["id"],
            info.get("title", ""),
            info.get("description", ""),
            info.get("publishedDate", "")[:4],
            info.get("imageLinks", {}).get("thumbnail")
        ))

    conn.commit()
    conn.close()
