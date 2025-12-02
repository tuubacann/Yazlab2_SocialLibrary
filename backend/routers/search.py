from fastapi import APIRouter, Query
from backend.services.tmdb_service import search_movies
from backend.services.book_service import search_books

router = APIRouter(prefix="/search", tags=["Search"])

@router.get("/movies")
async def search_movies_route(q: str):
    results = await search_movies(q)
    return results

@router.get("/books")
async def search_books_route(q: str):
    results = await search_books(q)
    return results

