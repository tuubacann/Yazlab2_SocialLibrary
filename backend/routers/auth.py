# backend/routers/auth.py

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "database", "app.db")

router = APIRouter(prefix="/auth", tags=["Auth"])

class LoginModel(BaseModel):
    identifier: str   # kullanıcı adı veya e-posta
    password: str

def get_conn():
    return sqlite3.connect(DB_PATH, check_same_thread=False)


@router.post("/login")
def login(data: LoginModel):
    """
    identifier: username veya email
    password: düz şifre (şimdilik hash yok, proje için yeterli)
    """
    conn = get_conn()
    cur = conn.cursor()

    cur.execute(
        """
        SELECT id, username, email
        FROM users
        WHERE (username = ? OR email = ?)
          AND password = ?
        """,
        (data.identifier, data.identifier, data.password),
    )

    row = cur.fetchone()
    conn.close()

    if row is None:
        raise HTTPException(status_code=401, detail="Kullanıcı adı/e-posta veya şifre hatalı")

    return {
        "id": row[0],
        "username": row[1],
        "email": row[2],
    }
