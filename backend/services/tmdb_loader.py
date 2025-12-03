import requests
import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "database", "app.db")

TMDB_API_KEY = "a5e3fc87101e9669afaf26d8f3981157"  # <- bana key'i ver burayı doldurayım

def get_conn():
    return sqlite3.connect(DB_PATH)

def save_content(item, type_):
    conn = get_conn()
    cur = conn.cursor()

    cur.execute("SELECT id FROM contents WHERE external_id=?", (item["id"],))
    exists = cur.fetchone()

    if exists:
        conn.close()
        return

    cur.execute(
        """
        INSERT INTO contents (external_id, type, title, description, year, cover_url)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            item["id"],
            type_,
            item.get("title") or item.get("name"),
            item.get("overview"),
            (item.get("release_date") or "0")[:4],
            f"https://image.tmdb.org/t/p/w500{item.get('poster_path')}" if item.get("poster_path") else None,
        )
    )

    conn.commit()
    conn.close()


def fetch_movies():
    print("Popüler filmler çekiliyor...")
    url = f"https://api.themoviedb.org/3/movie/popular?api_key={TMDB_API_KEY}&language=tr-TR&page="
    for page in range(1, 5):  # 4 sayfa → 80 film
        res = requests.get(url + str(page)).json()
        for movie in res["results"]:
            save_content(movie, "movie")


def fetch_books():
    print("Google Books kitaplar çekiliyor...")
    for i in range(10):  # her seferde 8 tane → 80 kitap
        url = f"https://www.googleapis.com/books/v1/volumes?q=fiction&startIndex={i*8}&maxResults=8&langRestrict=tr"
        res = requests.get(url).json()

        if "items" not in res:
            continue

        for book in res["items"]:
            volume = book["volumeInfo"]

            save_content(
                {
                    "id": book["id"],
                    "title": volume.get("title"),
                    "overview": volume.get("description"),
                    "release_date": volume.get("publishedDate", "0"),
                    "poster_path": None,
                },
                "book"
            )


def load_all():
    fetch_movies()
    fetch_books()
    print("✔ Veri tabanına 160 içerik yüklendi!")
