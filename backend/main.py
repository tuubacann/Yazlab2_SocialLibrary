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

app = FastAPI(title="Social Library API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(contents_router)
app.include_router(feed_router)
app.include_router(library_router)
app.include_router(reviews_router)
app.include_router(likes_router)
app.include_router(search_router)

@app.on_event("startup")
def startup_event():
    create_tables()

@app.get("/")
def home():
    return {"message": "Social Library API is running!"}
