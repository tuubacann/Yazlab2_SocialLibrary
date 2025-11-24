from fastapi import APIRouter

router = APIRouter(
    prefix="/auth",
    tags=["Auth"]
)

@router.get("/ping")
def auth_ping():
    return {"message": "auth router is working"}
