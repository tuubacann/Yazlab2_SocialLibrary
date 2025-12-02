import httpx
import os
from dotenv import load_dotenv

load_dotenv()

GOOGLE_BOOKS_API_KEY = os.getenv("GOOGLE_BOOKS_API_KEY")

async def search_books(query: str):
    url = "https://www.googleapis.com/books/v1/volumes"

    params = {
        "q": query,
        "maxResults": 10
    }

    if GOOGLE_BOOKS_API_KEY:
        params["key"] = GOOGLE_BOOKS_API_KEY

    async with httpx.AsyncClient() as client:
        response = await client.get(url, params=params)
        data = response.json()

        results = []

        for item in data.get("items", []):
            info = item.get("volumeInfo", {})

            results.append({
                "id": item.get("id"),  # GOOGLE BOOKS ID EKLENDİ ✔
                "title": info.get("title"),
                "authors": info.get("authors"),
                "description": info.get("description"),
                "page_count": info.get("pageCount"),
                "thumbnail": info.get("imageLinks", {}).get("thumbnail"),
                "published_date": info.get("publishedDate")
            })

        return results
