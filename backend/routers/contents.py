from fastapi import APIRouter, HTTPException
import requests
from pydantic import BaseModel
import sqlite3

router = APIRouter(
    prefix="/contents",
    tags=["Contents"]
)

TMDB_API_KEY = "7c65b0a66ca6fb836826705f18def722"

# --------------------
# MOVIE SEARCH
# --------------------
@router.get("/search_movie")
def search_movie(query: str):
    if not query:
        raise HTTPException(status_code=400, detail="Arama terimi gerekli.")

    url = f"https://api.themoviedb.org/3/search/movie?api_key={TMDB_API_KEY}&query={query}&language=tr-TR"
    response = requests.get(url)

    if response.status_code != 200:
        raise HTTPException(status_code=500, detail="TMDb API hatası.")

    data = response.json()

    results = []
    for movie in data.get("results", []):
        results.append({
            "id": movie.get("id"),
            "title": movie.get("title"),
            "overview": movie.get("overview"),
            "year": movie.get("release_date", "")[:4],
            "poster": f"https://image.tmdb.org/t/p/w500{movie.get('poster_path')}" if movie.get("poster_path") else None
        })

    return {"results": results}


# --------------------
# BOOK SEARCH
# --------------------
@router.get("/search_book")
def search_book(query: str):
    if not query:
        raise HTTPException(status_code=400, detail="Arama terimi gerekli.")

    url = f"https://www.googleapis.com/books/v1/volumes?q={query}"
    response = requests.get(url)

    if response.status_code != 200:
        raise HTTPException(status_code=500, detail="Google Books API hatası.")

    data = response.json()

    results = []
    for item in data.get("items", []):
        info = item.get("volumeInfo", {})
        results.append({
            "id": item.get("id"),
            "title": info.get("title"),
            "authors": info.get("authors"),
            "description": info.get("description"),
            "year": info.get("publishedDate", "")[:4],
            "cover": info.get("imageLinks", {}).get("thumbnail")
        })

    return {"results": results}


# --------------------
# SAVE CONTENT
# --------------------
class ContentSave(BaseModel):
    external_id: str
    type: str   # movie/book
    title: str
    description: str | None = None
    year: int | None = None
    cover_url: str | None = None

@router.post("/save")
def save_content(content: ContentSave):
    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    cursor.execute("SELECT id FROM contents WHERE external_id=? AND type=?",
                   (content.external_id, content.type))
    exists = cursor.fetchone()

    if exists:
        conn.close()
        return {"message": "İçerik zaten kayıtlı.", "content_id": exists[0]}

    cursor.execute("""
        INSERT INTO contents (external_id, type, title, description, year, cover_url)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (content.external_id, content.type, content.title, content.description, content.year, content.cover_url))

    conn.commit()
    cid = cursor.lastrowid
    conn.close()
    return {"message": "İçerik eklendi.", "content_id": cid}


# --------------------
# CONTENT DETAIL
# --------------------
@router.get("/{content_id}")
def get_content_detail(content_id: int):
    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    cursor.execute("""
        SELECT id, external_id, type, title, description, year, cover_url
        FROM contents
        WHERE id=?
    """, (content_id,))

    row = cursor.fetchone()
    conn.close()

    if not row:
        raise HTTPException(status_code=404, detail="İçerik bulunamadı.")

    return {
        "id": row[0],
        "external_id": row[1],
        "type": row[2],
        "title": row[3],
        "description": row[4],
        "year": row[5],
        "cover_url": row[6]
    }


# --------------------
# CONTENT STATISTICS
# --------------------
@router.get("/stats/{content_id}")
def get_content_stats(content_id: int):
    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    cursor.execute("""
        SELECT title, description, year, cover_url
        FROM contents
        WHERE id=?
    """, (content_id,))
    info = cursor.fetchone()

    if not info:
        conn.close()
        raise HTTPException(status_code=404, detail="İçerik bulunamadı.")

    # review count
    cursor.execute("SELECT COUNT(*) FROM reviews WHERE content_id=?", (content_id,))
    review_count = cursor.fetchone()[0]

    # rating average
    cursor.execute("SELECT AVG(rating) FROM reviews WHERE content_id=? AND rating IS NOT NULL", (content_id,))
    avg_rating = cursor.fetchone()[0] or 0

    # last comment
    cursor.execute("""
        SELECT comment, created_at
        FROM reviews
        WHERE content_id=?
        ORDER BY created_at DESC LIMIT 1
    """, (content_id,))
    last = cursor.fetchone()

    # like count
    cursor.execute("SELECT COUNT(*) FROM likes WHERE content_id=?", (content_id,))
    like_count = cursor.fetchone()[0]

    conn.close()

    return {
        "content_id": content_id,
        "title": info[0],
        "description": info[1],
        "year": info[2],
        "cover_url": info[3],
        "review_count": review_count,
        "average_rating": round(avg_rating, 2),
        "last_comment": last[0] if last else None,
        "last_comment_time": last[1] if last else None,
        "like_count": like_count
    }
