from fastapi import FastAPI
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
from backend.routers import library
# ENV yükle
load_dotenv()

# Modelleri yükle
from backend.models import create_tables

# Router importları
from backend.routers import (
    auth,
    users,
    contents,
    feed,
    library,
    reviews,
    likes,
    search
)

# -----------------------------------
# FastAPI App
# -----------------------------------
app = FastAPI(title="Social Library API")

# -----------------------------------
# CORS Ayarları (Frontend bağlanabilsin diye)
# -----------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],      # Tüm domainlere izin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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
app.include_router(search.router)

# -----------------------------------
# Tabloları ilk çalıştırmada oluştur
# -----------------------------------
@app.on_event("startup")
def startup_event():
    create_tables()

# -----------------------------------
# Root endpoint
# -----------------------------------
@app.get("/")
def home():
    return {"message": "Social Library API is running!"}
