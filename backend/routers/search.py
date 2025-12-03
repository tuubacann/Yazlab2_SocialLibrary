# backend/routers/search.py

from fastapi import APIRouter, HTTPException, Query
from backend.services.tmdb_service import search_movies
from backend.services.book_service import search_books

router = APIRouter(prefix="/search", tags=["Search"])

# ------------------------------------------------
# 🔍 Filmler için arama
# ------------------------------------------------
@router.get("/movies")
async def search_movies_route(q: str | None = None, query: str | None = None):
    term = q or query
    if not term:
        raise HTTPException(400, "Arama terimi boş olamaz.")
    return await search_movies(term)

@router.get("/books")
async def search_books_route(q: str | None = None, query: str | None = None):
    term = q or query
    if not term:
        raise HTTPException(400, "Arama terimi boş olamaz.")
    return await search_books(term)

