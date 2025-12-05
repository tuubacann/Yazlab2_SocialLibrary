from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sqlite3
from datetime import datetime, timezone, timedelta
from fastapi import UploadFile, File
# DOĞRU DB PATH
from backend.models import DB_PATH

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


class UserCreate(BaseModel):
    username: str
    email: str
    password: str


class UserUpdate(BaseModel):
    username: str
    email: str
    password: str | None = None
    avatar: str | None = None
    bio: str | None = None


class FollowModel(BaseModel):
    my_id: int
    target_id: int


class UserLogin(BaseModel):
    email: str
    password: str


def now_tr():
    return datetime.now(timezone(timedelta(hours=3))).isoformat()


# -------------------------------------------------
# KULLANICI OLUŞTUR
# -------------------------------------------------
@router.post("/create")
def create_user(data: UserCreate):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    # Kullanıcı adı veya email zaten var mı?
    cur.execute(
        "SELECT id FROM users WHERE username=? OR email=?",
        (data.username, data.email),
    )
    if cur.fetchone():
        conn.close()
        raise HTTPException(
            status_code=400,
            detail="Bu kullanıcı adı veya bu email zaten kayıtlı."
        )

    # Yeni kullanıcı ekle
    cur.execute(
        """
        INSERT INTO users (username, email, password)
        VALUES (?, ?, ?)
        """,
        (data.username, data.email, data.password),
    )

    conn.commit()
    new_id = cur.lastrowid
    conn.close()

    return {
        "message": "Kayıt başarılı!",
        "user_id": new_id,
    }


# -------------------------------------------------
# PROFİL GETİR
# -------------------------------------------------
@router.get("/{user_id}")
def get_user_profile(user_id: int):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    cur.execute(
        """
        SELECT id, username, email, avatar, bio, profile_image
        FROM users
        WHERE id=?
        """,
        (user_id,),
    )

    user = cur.fetchone()
    if not user:
        conn.close()
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı.")

    # Takipçi / takip edilen sayıları
    cur.execute(
        "SELECT COUNT(*) FROM follows WHERE following_id=?",
        (user_id,),
    )
    followers_count = cur.fetchone()[0]

    cur.execute(
        "SELECT COUNT(*) FROM follows WHERE follower_id=?",
        (user_id,),
    )
    following_count = cur.fetchone()[0]

    conn.close()

    return {
        "id": user[0],
        "username": user[1],
        "email": user[2],
        "avatar": user[3],
        "bio": user[4],
        "profile_image": user[5],   # 🔥 EKLEDİK
        "followers_count": followers_count,
        "following_count": following_count,
    }



# -------------------------------------------------
# PROFİL GÜNCELLE
# -------------------------------------------------
@router.put("/update_profile/{user_id}")
def update_user(user_id: int, data: UserUpdate):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    # Mevcut kullanıcıyı çek
    cur.execute(
        """
        SELECT username, email, password, avatar, bio
        FROM users
        WHERE id=?
        """,
        (user_id,),
    )
    row = cur.fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı.")

    current_username, current_email, current_password, current_avatar, current_bio = row

    # Username / email çatışma kontrolü
    cur.execute(
        """
        SELECT id FROM users
        WHERE (username=? OR email=?) AND id != ?
        """,
        (data.username, data.email, user_id),
    )
    if cur.fetchone():
        conn.close()
        raise HTTPException(
            status_code=400,
            detail="Bu kullanıcı adı veya email başka bir kullanıcı tarafından kullanılıyor."
        )

    new_username = data.username or current_username
    new_email = data.email or current_email

    # Password boş veya None ise şifreyi değiştirme
    if data.password is None or data.password == "":
        new_password = current_password
    else:
        new_password = data.password

    # Avatar / bio için de aynı mantık
    new_avatar = (
        current_avatar if data.avatar is None or data.avatar == "" else data.avatar
    )
    new_bio = current_bio if data.bio is None else data.bio

    cur.execute(
        """
        UPDATE users
        SET username=?, email=?, password=?, avatar=?, bio=?
        WHERE id=?
        """,
        (new_username, new_email, new_password, new_avatar, new_bio, user_id),
    )

    if cur.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı.")

    conn.commit()
    conn.close()

    return {"message": "Profil güncellendi."}


# -------------------------------------------------
# TAKİP ET
# -------------------------------------------------
@router.post("/follow")
def follow_user(data: FollowModel):
    if data.my_id == data.target_id:
        raise HTTPException(status_code=400, detail="Kendini takip edemezsin.")

    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    # Kullanıcı var mı?
    cur.execute("SELECT id FROM users WHERE id=?", (data.my_id,))
    if cur.fetchone() is None:
        conn.close()
        raise HTTPException(
            status_code=404, detail="Takip eden kullanıcı bulunamadı."
        )

    cur.execute("SELECT id FROM users WHERE id=?", (data.target_id,))
    if cur.fetchone() is None:
        conn.close()
        raise HTTPException(
            status_code=404, detail="Takip edilecek kullanıcı bulunamadı."
        )

    # Zaten takip ediyor mu?
    cur.execute(
        """
        SELECT id FROM follows
        WHERE follower_id=? AND following_id=?
        """,
        (data.my_id, data.target_id),
    )

    if cur.fetchone():
        conn.close()
        return {"message": "Zaten takip ediyorsun."}

    # TAKİP EKLE
    cur.execute(
        """
        INSERT INTO follows (follower_id, following_id)
        VALUES (?, ?)
        """,
        (data.my_id, data.target_id),
    )

    # FAALİYET EKLE
    cur.execute(
        """
        INSERT INTO activities (user_id, content_id, action, created_at)
        VALUES (?, ?, ?, ?)
        """,
        (data.my_id, None, "follow", now_tr()),
    )

    conn.commit()
    conn.close()

    return {"message": "Takip edildi."}


# -------------------------------------------------
# TAKİPTEN ÇIK
# -------------------------------------------------
@router.delete("/unfollow")
def unfollow_user(data: FollowModel):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    cur.execute(
        """
        DELETE FROM follows
        WHERE follower_id=? AND following_id=?
        """,
        (data.my_id, data.target_id),
    )

    if cur.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Takip ilişkisi bulunamadı.")

    cur.execute(
        """
        INSERT INTO activities (user_id, content_id, action, created_at)
        VALUES (?, ?, ?, ?)
        """,
        (data.my_id, None, "unfollow", now_tr()),
    )

    conn.commit()
    conn.close()

    return {"message": "Takipten çıkıldı."}


# -------------------------------------------------
# TAKİPÇİLER
# -------------------------------------------------
@router.get("/{user_id}/followers")
def get_followers(user_id: int):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    cur.execute(
        """
        SELECT users.id, users.username, users.avatar
        FROM follows
        JOIN users ON follows.follower_id = users.id
        WHERE follows.following_id=?
        """,
        (user_id,),
    )

    rows = cur.fetchall()
    conn.close()

    return [
        {"id": r[0], "username": r[1], "avatar": r[2]}
        for r in rows
    ]


# -------------------------------------------------
# TAKİP EDİLENLER
# -------------------------------------------------
@router.get("/{user_id}/following")
def get_following(user_id: int):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    cur.execute(
        """
        SELECT users.id, users.username, users.avatar
        FROM follows
        JOIN users ON follows.following_id = users.id
        WHERE follows.follower_id=?
        """,
        (user_id,),
    )

    rows = cur.fetchall()
    conn.close()

    return [
        {"id": r[0], "username": r[1], "avatar": r[2]}
        for r in rows
    ]


# -------------------------------------------------
# LOGIN
# -------------------------------------------------
@router.post("/login")
def login_user(data: UserLogin):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    cur.execute(
        """
        SELECT id, username, email, password
        FROM users
        WHERE email=?
        """,
        (data.email,),
    )

    user = cur.fetchone()
    conn.close()

    if not user:
        raise HTTPException(status_code=401, detail="E-posta veya şifre hatalı.")

    user_id, username, email, db_password = user

    if data.password != db_password:
        raise HTTPException(status_code=401, detail="E-posta veya şifre hatalı.")

    return {
        "id": user_id,
        "username": username,
        "email": email,
    }
# -------------------------------------------------
# PROFİL RESMİ YÜKLE
# -------------------------------------------------
@router.post("/upload-profile-image/{user_id}")
async def upload_profile_image(user_id: int, file: UploadFile = File(...)):
    import os

    ext = file.filename.split(".")[-1]
    filename = f"profile_{user_id}.{ext}"
    filepath = f"uploads/{filename}"

    # uploads klasörü yoksa oluştur
    os.makedirs("uploads", exist_ok=True)

    # Dosyayı kaydet
    with open(filepath, "wb") as buffer:
        buffer.write(await file.read())

    # DB bağlantısı
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    cur = conn.cursor()

    # Veritabanına kaydet
    cur.execute("UPDATE users SET profile_image=? WHERE id=?", (filepath, user_id))
    conn.commit()
    conn.close()

    return {"status": "ok", "path": filepath}
