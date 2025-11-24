from fastapi import FastAPI
from backend.models import create_tables
from backend.routers import reviews
from backend.routers import likes


app = FastAPI(title="Social Library API")

# Router dosyalarını import edeceğiz (şimdilik boş)
from backend.routers import auth, users, contents, feed, library

# Router'ları bağla
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(contents.router)
app.include_router(feed.router)
app.include_router(library.router)
app.include_router(reviews.router)
app.include_router(likes.router)

# Uygulama başladığında tabloları oluştur
@app.on_event("startup")
def startup_event():
    create_tables()

@app.get("/")
def home():
    return {"message": "Social Library API is running!"}
