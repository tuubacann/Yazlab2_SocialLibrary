import httpx
import os
from dotenv import load_dotenv

load_dotenv()

GOOGLE_API_KEY = os.getenv("GOOGLE_BOOKS_API_KEY")

BASE_URL = "https://www.googleapis.com/books/v1/volumes"

# ------------------------------------------------------------
# 1) Backend'in çağırdığı fonksiyon → zorunlu isim
# ------------------------------------------------------------
async def search_books_from_google(query: str):
    return await search_books(query)


# ------------------------------------------------------------
# 2) Asıl kitap arama fonksiyonu
# ------------------------------------------------------------
async def search_books(query: str):
    if not query:
        return []

    params = {
        "q": query,
        "maxResults": 20,
    }

    # API key varsa ekliyoruz
    if GOOGLE_API_KEY:
        params["key"] = GOOGLE_API_KEY

    async with httpx.AsyncClient() as client:
        r = await client.get(BASE_URL, params=params)
        data = r.json()

        items = data.get("items", [])
        results = []

        for book in items:
            info = book.get("volumeInfo", {})

            results.append({
                "id": book.get("id"),
                "title": info.get("title"),
                "authors": info.get("authors", []),
                "description": info.get("description", ""),
                "published_date": info.get("publishedDate"),
                "cover_url": info.get("imageLinks", {}).get("thumbnail")
            })

        return results
