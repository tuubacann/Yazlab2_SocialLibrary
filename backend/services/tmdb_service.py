import httpx
import os
from dotenv import load_dotenv

load_dotenv()

TMDB_API_KEY = os.getenv("TMDB_API_KEY")

# Debug için ekliyoruz (sende şu an None geliyor!)
print("TMDB API KEY:", TMDB_API_KEY)

BASE_URL = "https://api.themoviedb.org/3/search/movie"

async def search_movies(query: str):
    if not TMDB_API_KEY:
        print("HATA: TMDB_API_KEY okunamadı!")
        return []

    url = f"{BASE_URL}?api_key={TMDB_API_KEY}&query={query}&language=tr-TR"

    async with httpx.AsyncClient() as client:
        r = await client.get(url)
        data = r.json()

        results = []
        for movie in data.get("results", []):
            results.append({
                "id": movie.get("id"),
                "title": movie.get("title"),
                "overview": movie.get("overview"),
                "release_date": movie.get("release_date"),
                "poster": f"https://image.tmdb.org/t/p/w500{movie.get('poster_path')}" if movie.get("poster_path") else None
            })

        return results
