from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sqlite3, os
from datetime import datetime, timezone, timedelta

router = APIRouter(prefix="/lists", tags=["Lists"])

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "database", "app.db")

def get_conn():
    return sqlite3.connect(DB_PATH, check_same_thread=False)

def now():
    return datetime.now(timezone(timedelta(hours=3))).isoformat()


# ---------------------------
# MODELS
# ---------------------------
class NewList(BaseModel):
    user_id: int
    name: str

class AddItem(BaseModel):
    list_id: int
    movie_id: int
    title: str
    poster: str


# ---------------------------
# 1) Liste oluştur
# ---------------------------
@router.post("/create")
def create_list(data: NewList):
    conn = get_conn()
    cur = conn.cursor()

    cur.execute(
        "INSERT INTO lists (user_id, name, created_at) VALUES (?, ?, ?)",
        (data.user_id, data.name, now())
    )
    conn.commit()

    return {"message": "Liste oluşturuldu."}


# ---------------------------
# 2) kullanıcının listelerini getir
# ---------------------------
@router.get("/user/{user_id}")
def get_lists(user_id: int):
    conn = get_conn()
    cur = conn.cursor()

    res = cur.execute("SELECT * FROM lists WHERE user_id=?", (user_id,)).fetchall()

    return [
        {"id": r[0], "user_id": r[1], "name": r[2], "created_at": r[3]}
        for r in res
    ]


# ---------------------------
# 3) Liste sil
# ---------------------------
@router.delete("/{list_id}")
def delete_list(list_id: int):
    conn = get_conn()
    cur = conn.cursor()

    cur.execute("DELETE FROM list_items WHERE list_id=?", (list_id,))
    cur.execute("DELETE FROM lists WHERE id=?", (list_id,))
    conn.commit()

    return {"message": "Liste silindi."}


# ---------------------------
# 4) Listeye film ekle
# ---------------------------
@router.post("/add")
def add_item(data: AddItem):
    conn = get_conn()
    cur = conn.cursor()

    cur.execute("""
        INSERT INTO list_items (list_id, movie_id, title, poster, created_at)
        VALUES (?, ?, ?, ?, ?)
    """, (data.list_id, data.movie_id, data.title, data.poster, now()))

    conn.commit()

    return {"message": "Listeye eklendi."}


# ---------------------------
# 5) Listedeki tüm filmleri getir
# ---------------------------
@router.get("/items/{list_id}")
def get_list_items(list_id: int):
    conn = get_conn()
    cur = conn.cursor()

    res = cur.execute("SELECT * FROM list_items WHERE list_id=?", (list_id,)).fetchall()

    return [
        {"id": r[0], "list_id": r[1], "movie_id": r[2], "title": r[3], "poster": r[4], "created_at": r[5]}
        for r in res
    ]


# ---------------------------
# 6) Listeden film sil
# ---------------------------
@router.delete("/items/{item_id}")
def delete_item(item_id: int):
    conn = get_conn()
    cur = conn.cursor()

    cur.execute("DELETE FROM list_items WHERE id=?", (item_id,))
    conn.commit()

    return {"message": "Film listeden çıkarıldı."}
