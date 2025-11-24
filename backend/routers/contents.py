from fastapi import APIRouter, HTTPException
import requests
import os
from pydantic import BaseModel
import sqlite3


router = APIRouter(
    prefix="/contents",
    tags=["Contents"]
)

# -----------------------
# TMDb Film Arama
# -----------------------

TMDB_API_KEY = "7c65b0a66ca6fb836826705f18def722"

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
        volume = item.get("volumeInfo", {})
        results.append({
            "id": item.get("id"),
            "title": volume.get("title"),
            "authors": volume.get("authors"),
            "description": volume.get("description"),
            "year": volume.get("publishedDate", "")[:4],
            "cover": volume.get("imageLinks", {}).get("thumbnail")
        })

    return {"results": results}
class ContentSave(BaseModel):
    external_id: str
    type: str  # "movie" veya "book"
    title: str
    description: str = None
    year: str = None
    cover_url: str = None

@router.post("/save")
def save_content(content: ContentSave):
    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    # Daha önce eklenmiş mi?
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
    content_id = cursor.lastrowid
    conn.close()

    return {
        "message": "İçerik başarıyla kaydedildi.",
        "content_id": content_id
    }
@router.get("/{content_id}")
def get_content_detail(content_id: int):
    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    cursor.execute("""
        SELECT id, external_id, type, title, description, year, cover_url
        FROM contents
        WHERE id=?
    """, (content_id,))

    data = cursor.fetchone()
    conn.close()

    if not data:
        raise HTTPException(status_code=404, detail="İçerik bulunamadı.")

    return {
        "id": data[0],
        "external_id": data[1],
        "type": data[2],
        "title": data[3],
        "description": data[4],
        "year": data[5],
        "cover_url": data[6]
    }

@router.get("/stats/{content_id}")
def get_content_stats(content_id: int):
    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    # İçerik bilgisi
    cursor.execute("""
        SELECT id, title, description, year, cover_url
        FROM contents
        WHERE id=?
    """, (content_id,))
    
    content = cursor.fetchone()
    if not content:
        conn.close()
        raise HTTPException(status_code=404, detail="İçerik bulunamadı.")

    # Yorum sayısı
    cursor.execute("SELECT COUNT(*) FROM reviews WHERE content_id=?", (content_id,))
    review_count = cursor.fetchone()[0]

    # Ortalama rating
    cursor.execute("SELECT AVG(rating) FROM reviews WHERE content_id=? AND rating IS NOT NULL", 
                   (content_id,))
    avg_rating = cursor.fetchone()[0]
    if avg_rating is None:
        avg_rating = 0

    # Son yorum
    cursor.execute("""
        SELECT comment, created_at
        FROM reviews
        WHERE content_id=?
        ORDER BY created_at DESC
        LIMIT 1
    """, (content_id,))
    last_comment = cursor.fetchone()

    # Beğeni (like) sistemini biraz sonra ekleyeceğiz
    like_count = 0

    conn.close()

    return {
        "content_id": content_id,
        "title": content[1],
        "description": content[2],
        "year": content[3],
        "cover_url": content[4],
        "review_count": review_count,
        "average_rating": round(avg_rating, 2),
        "last_comment": last_comment[0] if last_comment else None,
        "last_comment_time": last_comment[1] if last_comment else None,
        "like_count": like_count
    }




