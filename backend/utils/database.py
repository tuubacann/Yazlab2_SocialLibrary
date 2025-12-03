import os
import sqlite3

# PROJENİN GERÇEK KÖK DİZİNİN BULUNMASI
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# DOĞRU DATABASE YOLU
DB_PATH = os.path.join(BASE_DIR, "database", "app.db")

def get_conn():
    return sqlite3.connect(DB_PATH, check_same_thread=False)
