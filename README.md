# 📚 Social Library (Yazlab2)

Kullanıcıların kitap içerikleri oluşturabildiği, paylaşabildiği ve etkileşim kurabildiği tam yığın (full-stack) sosyal kütüphane uygulaması.

Bu proje, **Kocaeli Üniversitesi Bilgisayar Mühendisliği – Yazılım Laboratuvarı II** dersi kapsamında geliştirilmiştir.

---

## 🚀 Özellikler

- 👤 Kullanıcı kayıt / giriş sistemi  
- 📖 Kitap içerikleri paylaşma  
- 📝 İçerik oluşturma ve listeleme  
- 🔎 Kütüphane verilerini görüntüleme  
- 📊 Kullanıcı aktivitelerini takip etme  
- 🌐 RESTful API mimarisi  
- 💾 SQLite veritabanı entegrasyonu  
- ⚡ Modern React + Vite arayüzü  

---

## 🏗️ Sistem Mimarisi

Frontend ve backend ayrık mimari ile geliştirilmiştir.

SocialLibrary
│
├── backend
│ ├── routers
│ ├── models.py
│ ├── database.py
│ ├── main.py
│ └── utils
│
├── social-library-frontend
│ ├── src
│ ├── public
│ └── index.html
│
├── database
│ └── app.db

---

## 🧰 Kullanılan Teknolojiler

### Backend
- Python
- FastAPI
- SQLite
- SQLAlchemy

### Frontend
- React
- Vite
- JavaScript
- HTML / CSS

---

## ⚙️ Kurulum

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
