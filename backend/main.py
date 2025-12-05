from fastapi import FastAPI
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

# Modeller
from backend.models import create_tables

# Router'lar
from backend.routers.auth import router as auth_router
from backend.routers.users import router as users_router
from backend.routers.contents import router as contents_router
from backend.routers.feed import router as feed_router
from backend.routers.library import router as library_router
from backend.routers.reviews import router as reviews_router
from backend.routers.likes import router as likes_router
from backend.routers.search import router as search_router
from backend.routers.activity_likes import router as activity_likes_router
from backend.routers.activity_comments import router as activity_comments_router
from backend.routers.activity_comment_likes import router as activity_comment_likes_router

# 🔥 Content Loader (filmler + kitaplar otomatik yükler)
from backend.services.content_loader import load_all


app = FastAPI(title="Social Library API")

# ------------------------------------------------------------
# 🔥 DEMO DATA YÜKLEYEN ENDPOINT (MODERN KİTAPLAR + POPÜLER FİLMLER)
# ------------------------------------------------------------
@app.get("/load_demo_data")
def load_demo_data():
    load_all()  # film + kitap yükleyici
    return {"message": "Demo içerikler yüklendi!"}


# ------------------------------------------------------------
# CORS
# ------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ------------------------------------------------------------
# Router Ekleme
# ------------------------------------------------------------
app.include_router(auth_router)
app.include_router(users_router)
app.include_router(contents_router)
app.include_router(feed_router)
app.include_router(library_router)
app.include_router(reviews_router)
app.include_router(likes_router)
app.include_router(search_router)
app.include_router(activity_likes_router)
app.include_router(activity_comments_router)
app.include_router(activity_comment_likes_router)


# ------------------------------------------------------------
# Startup
# ------------------------------------------------------------
@app.on_event("startup")
def startup_event():
    create_tables()
    import backend.database.init_extra_tables

# ------------------------------------------------------------
# Root
# ------------------------------------------------------------
@app.get("/")
def home():
    return {"message": "Social Library API is running!"}
