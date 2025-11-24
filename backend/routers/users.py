from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sqlite3

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)

# ----------------------------
# MODELLER
# ----------------------------

class UserCreate(BaseModel):
    username: str
    email: str
    password: str

class UserUpdate(BaseModel):
    username: str
    email: str
    password: str


# ----------------------------
# KULLANICI OLUŞTUR
# ----------------------------

@router.post("/create")
def create_user(data: UserCreate):
    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    # Username veya email var mı?
    cursor.execute("SELECT id FROM users WHERE username=? OR email=?", (data.username, data.email))
    if cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=400, detail="Kullanıcı adı veya email zaten kayıtlı.")

    cursor.execute("""
        INSERT INTO users (username, email, password)
        VALUES (?, ?, ?)
    """, (data.username, data.email, data.password))

    conn.commit()
    conn.close()

    return {"message": "Kullanıcı başarıyla oluşturuldu!"}


# ----------------------------
# KULLANICI PROFİL GETİR
# ----------------------------

@router.get("/{user_id}")
def get_user_profile(user_id: int):
    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    cursor.execute("""
        SELECT id, username, email
        FROM users
        WHERE id=?
    """, (user_id,))

    row = cursor.fetchone()
    conn.close()

    if not row:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı.")

    return {
        "id": row[0],
        "username": row[1],
        "email": row[2]
    }


# ----------------------------
# KULLANICI PROFİL GÜNCELLE
# ----------------------------

@router.put("/update_profile/{user_id}")
def update_user(user_id: int, data: UserUpdate):
    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE users
        SET username=?, email=?, password=?
        WHERE id=?
    """, (data.username, data.email, data.password, user_id))

    conn.commit()
    conn.close()

    return {"message": "Profil güncellendi."}


# ----------------------------
# TAKİP ET
# ----------------------------

@router.post("/follow/{target_id}")
def follow_user(target_id: int, my_id: int):
    if target_id == my_id:
        raise HTTPException(status_code=400, detail="Kendini takip edemezsin.")

    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    # Var mı kontrol
    cursor.execute("SELECT id FROM follows WHERE follower_id=? AND following_id=?", (my_id, target_id))
    if cursor.fetchone():
        conn.close()
        return {"message": "Zaten takip ediyorsun."}

    cursor.execute("""
        INSERT INTO follows (follower_id, following_id)
        VALUES (?, ?)
    """, (my_id, target_id))

    conn.commit()
    conn.close()

    return {"message": "Takip edildi."}


# ----------------------------
# TAKİPTEN ÇIK
# ----------------------------

@router.delete("/unfollow/{target_id}")
def unfollow_user(target_id: int, my_id: int):
    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    cursor.execute("""
        DELETE FROM follows
        WHERE follower_id=? AND following_id=?
    """, (my_id, target_id))

    conn.commit()
    conn.close()

    return {"message": "Takipten çıkıldı."}


# ----------------------------
# TAKİPÇİLER LİSTESİ
# ----------------------------

@router.get("/{user_id}/followers")
def get_followers(user_id: int):
    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    cursor.execute("""
        SELECT users.id, users.username
        FROM follows
        JOIN users ON follows.follower_id = users.id
        WHERE follows.following_id=?
    """, (user_id,))

    rows = cursor.fetchall()
    conn.close()

    return [{"id": r[0], "username": r[1]} for r in rows]


# ----------------------------
# TAKİP EDİLENLER LİSTESİ
# ----------------------------

@router.get("/{user_id}/following")
def get_following(user_id: int):
    conn = sqlite3.connect("database/app.db")
    cursor = conn.cursor()

    cursor.execute("""
        SELECT users.id, users.username
        FROM follows
        JOIN users ON follows.following_id = users.id
        WHERE follows.follower_id=?
    """, (user_id,))

    rows = cursor.fetchall()
    conn.close()

    return [{"id": r[0], "username": r[1]} for r in rows]
