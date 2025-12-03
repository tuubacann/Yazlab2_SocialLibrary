import httpx

BASE_URL = "https://www.googleapis.com/books/v1/volumes"


async def search_books_from_google(query: str):
    return await search_books(query)


async def search_books(query: str):
    if not query:
        return []

    # FİLTRE KALDIRILDI → popüler kitaplar artık çıkar!
    params = {
        "q": query,          # Küçük Prens burada direkt bulunur
        "maxResults": 40,
        "orderBy": "relevance",
        "printType": "books",
    }

    async with httpx.AsyncClient() as client:
        r = await client.get(BASE_URL, params=params)
        data = r.json()

        items = data.get("items", [])
        results = []

        for item in items:
            info = item.get("volumeInfo", {})

            # Kapak resmi yoksa gösterme
            image = info.get("imageLinks", {}).get("thumbnail")
            if not image:
                continue

            results.append({
                "id": item.get("id"),
                "title": info.get("title"),
                "authors": info.get("authors", []),
                "description": info.get("description", ""),
                "published_date": info.get("publishedDate"),
                "cover_url": image,
            })

        # Sonuçları 60 ile sınırla (fazlaysa)
        return results[:60]
