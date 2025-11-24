from fastapi import APIRouter

router = APIRouter(
    prefix="/feed",
    tags=["Feed"]
)

@router.get("/ping")
def feed_ping():
    return {"message": "feed router is working"}
