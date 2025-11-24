from fastapi import FastAPI
from backend.models import create_tables

# Router importları
from backend.routers import (
    auth,
    users,
    contents,
    feed,
    library,
    reviews,
    likes
)

# -----------------------------------
# FastAPI App
# -----------------------------------
app = FastAPI(title="Social Library API")

# -----------------------------------
# Router'ları bağlama
# -----------------------------------
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(contents.router)
app.include_router(feed.router)
app.include_router(library.router)
app.include_router(reviews.router)
app.include_router(likes.router)


# -----------------------------------
# Tabloları ilk çalıştırmada oluştur
# -----------------------------------
@app.on_event("startup")
def startup_event():
    create_tables()


# -----------------------------------
# Home Endpoint
# -----------------------------------
@app.get("/")
def home():
    return {"message": "Social Library API is running!"}
