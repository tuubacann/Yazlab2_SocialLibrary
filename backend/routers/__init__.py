from .auth import router as auth
from .users import router as users
from .contents import router as contents
from .feed import router as feed
from .library import router as library
from .reviews import router as reviews
from .likes import router as likes
from .search import router as search

__all__ = [
    "auth",
    "users",
    "contents",
    "feed",
    "library",
    "reviews",
    "likes",
    "search",
]
