import requests
import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "database", "app.db")

def get_conn():
    return sqlite3.connect(DB_PATH)

TMDB_KEY = os.getenv("TMDB_API_KEY")


##########################
#  FILMLER
##########################

def load_movies():
    url = f"https://api.themoviedb.org/3/movie/popular?api_key={TMDB_KEY}&language=tr-TR&page=1"
    data = requests.get(url).json()

    movies = data.get("results", [])[:80]

    conn = get_conn()
    cur = conn.cursor()

    for m in movies:
        cur.execute("""
            INSERT INTO contents (external_id, type, title, description, year, cover_url)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            m["id"],
            "movie",
            m["title"],
            m.get("overview", ""),
            m.get("release_date", "")[:4],
            f"https://image.tmdb.org/t/p/w500{m.get('poster_path','')}"
        ))

    conn.commit()
    conn.close()


##########################
#  KITAPLAR
##########################

def fetch_books_from_google(query):
    """Google Books'tan belirli bir kategori sorgusunu çeker"""
    url = f"https://www.googleapis.com/books/v1/volumes?q={query}&langRestrict=tr&maxResults=40"
    data = requests.get(url).json()
    return data.get("items", [])


def load_books():
    queries = [
        "subject:fiction&orderBy=relevance",
        "subject:young_adult&orderBy=relevance",
        "bestseller&orderBy=newest"
    ]

    conn = get_conn()
    cur = conn.cursor()

    for query in queries:
        items = fetch_books_from_google(query)
        for b in items:
            info = b.get("volumeInfo", {})

            cur.execute("""
                INSERT INTO contents (external_id, type, title, description, year, cover_url)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (
                b.get("id"),
                "book",
                info.get("title", "Bilinmeyen Kitap"),
                info.get("description", ""),
                info.get("publishedDate", "")[:4],
                info.get("imageLinks", {}).get("thumbnail", "")
            ))

    conn.commit()
    conn.close()


##########################
#  TÜMÜ
##########################

def load_all():
    load_movies()
    load_books()
