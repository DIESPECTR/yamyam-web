import os
import sys
import json
import sqlite3
import psycopg2
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

# Setup DB connection
DATABASE_URL = os.getenv("DATABASE_URL")
USING_SQLITE = False

if not DATABASE_URL or "sqlite" in DATABASE_URL:
    USING_SQLITE = True
    print("Using SQLite (local)")
else:
    print("Using PostgreSQL (cloud)")

def get_db_connection():
    if USING_SQLITE:
        return sqlite3.connect("khrum.db")
    else:
        return psycopg2.connect(DATABASE_URL, sslmode="require")

# --- PRODUCTS LIST ---
products = [
    # --- CHOCOLATE & BARS ---
    {"n": "Kinder Bueno (1 pack)", "c": 244, "p": 6, "f": 15, "cb": 25, "w": 86, "u": "pack", "a": ["kinder bueno", "kinder"]},
    {"n": "Snickers (std)", "c": 250, "p": 4, "f": 12, "cb": 33, "w": 50, "u": "pc", "a": ["snickers"]},
    {"n": "Snickers Super", "c": 402, "p": 7, "f": 19, "cb": 51, "w": 80, "u": "pack", "a": ["snickers super", "big snickers"]},
    {"n": "Mars (std)", "c": 227, "p": 2, "f": 8, "cb": 36, "w": 50, "u": "pc", "a": ["mars"]},
    {"n": "Twix (std)", "c": 248, "p": 2, "f": 12, "cb": 32, "w": 50, "u": "pack", "a": ["twix"]},
    {"n": "Bounty (2 pc)", "c": 278, "p": 2, "f": 14, "cb": 34, "w": 57, "u": "pack", "a": ["bounty"]},
    {"n": "KitKat (4 fingers)", "c": 217, "p": 3, "f": 11, "cb": 27, "w": 41, "u": "pc", "a": ["kitkat"]},
    {"n": "Milky Way", "c": 117, "p": 1, "f": 4, "cb": 19, "w": 26, "u": "pc", "a": ["milky way"]},
    {"n": "Picnic (Big)", "c": 365, "p": 5, "f": 18, "cb": 43, "w": 76, "u": "pc", "a": ["picnic"]},
    {"n": "Nuts (std)", "c": 249, "p": 3, "f": 13, "cb": 30, "w": 50, "u": "pc", "a": ["nuts"]},
    {"n": "Ritter Sport (Mini)", "c": 92, "p": 1, "f": 6, "cb": 9, "w": 16, "u": "pc", "a": ["ritter sport mini"]},
    {"n": "Ritter Sport (Bar)", "c": 550, "p": 7, "f": 35, "cb": 55, "w": 100, "u": "bar", "a": ["ritter sport"]},
    {"n": "Alpen Gold (Bar)", "c": 530, "p": 6, "f": 29, "cb": 60, "w": 90, "u": "bar", "a": ["alpen gold"]},
    {"n": "Milka (Bar)", "c": 530, "p": 6, "f": 30, "cb": 59, "w": 100, "u": "bar", "a": ["milka"]},

    # --- CHIPS & SNACKS ---
    {"n": "Lays (Small)", "c": 185, "p": 2, "f": 11, "cb": 19, "w": 35, "u": "pack", "a": ["lays", "lays small"]},
    {"n": "Lays (Medium)", "c": 420, "p": 5, "f": 26, "cb": 42, "w": 80, "u": "pack", "a": ["lays medium"]},
    {"n": "Lays (Big)", "c": 760, "p": 9, "f": 47, "cb": 76, "w": 145, "u": "pack", "a": ["lays big"]},
    {"n": "Pringles (Small)", "c": 210, "p": 2, "f": 13, "cb": 20, "w": 40, "u": "can", "a": ["pringles"]},
    {"n": "Pringles (Big)", "c": 860, "p": 6, "f": 54, "cb": 86, "w": 165, "u": "can", "a": ["pringles big"]},
    {"n": "Doritos", "c": 500, "p": 7, "f": 26, "cb": 60, "w": 100, "u": "pack", "a": ["doritos"]},
    {"n": "Cheetos", "c": 280, "p": 3, "f": 17, "cb": 28, "w": 55, "u": "pack", "a": ["cheetos"]},
    {"n": "HrusTeam", "c": 260, "p": 6, "f": 8, "cb": 40, "w": 60, "u": "pack", "a": ["hrusteam"]},
    
    # --- BURGERS ---
    {"n": "Big Mac", "c": 503, "p": 26, "f": 25, "cb": 42, "w": 200, "u": "pc", "a": ["big mac", "big hit"]},
    {"n": "Double Cheeseburger", "c": 442, "p": 25, "f": 23, "cb": 33, "w": 170, "u": "pc", "a": ["double cheeseburger"]},
    {"n": "Cheeseburger", "c": 302, "p": 16, "f": 13, "cb": 30, "w": 120, "u": "pc", "a": ["cheeseburger"]},
    {"n": "Hamburger", "c": 253, "p": 13, "f": 9, "cb": 30, "w": 105, "u": "pc", "a": ["hamburger"]},
    {"n": "Fries (Small)", "c": 220, "p": 3, "f": 10, "cb": 29, "w": 75, "u": "portion", "a": ["fries small"]},
    {"n": "Fries (Medium)", "c": 330, "p": 4, "f": 16, "cb": 42, "w": 110, "u": "portion", "a": ["fries medium"]},
    {"n": "Fries (Large)", "c": 434, "p": 5, "f": 21, "cb": 56, "w": 150, "u": "portion", "a": ["fries large"]},
    {"n": "Nuggets (6)", "c": 255, "p": 15, "f": 14, "cb": 18, "w": 100, "u": "portion", "a": ["nuggets 6"]},
    
    # --- KFC ---
    {"n": "Chefburger", "c": 530, "p": 24, "f": 28, "cb": 45, "w": 200, "u": "pc", "a": ["chefburger"]},
    {"n": "Twister", "c": 560, "p": 22, "f": 28, "cb": 55, "w": 220, "u": "pc", "a": ["twister"]},
    {"n": "Wings (3)", "c": 240, "p": 18, "f": 16, "cb": 10, "w": 90, "u": "portion", "a": ["wings"]},
    
    # --- BK ---
    {"n": "Whopper", "c": 640, "p": 28, "f": 36, "cb": 52, "w": 270, "u": "pc", "a": ["whopper"]},
    {"n": "Whopper Jr", "c": 330, "p": 14, "f": 18, "cb": 28, "w": 140, "u": "pc", "a": ["whopper jr"]},

    # --- DRINKS ---
    {"n": "Coca-Cola (0.33)", "c": 139, "p": 0, "f": 0, "cb": 35, "w": 330, "u": "can", "a": ["coke", "cola"]},
    {"n": "Coca-Cola (0.5)", "c": 210, "p": 0, "f": 0, "cb": 53, "w": 500, "u": "bottle", "a": ["coke 0.5"]},
    {"n": "Coca-Cola Zero", "c": 1, "p": 0, "f": 0, "cb": 0, "w": 500, "u": "bottle", "a": ["coke zero"]},
    {"n": "Pepsi (0.33)", "c": 142, "p": 0, "f": 0, "cb": 36, "w": 330, "u": "can", "a": ["pepsi"]},
    {"n": "Red Bull", "c": 113, "p": 0, "f": 0, "cb": 27, "w": 250, "u": "can", "a": ["red bull"]},
    {"n": "Water (0.5)", "c": 0, "p": 0, "f": 0, "cb": 0, "w": 500, "u": "bottle", "a": ["water"]}
]

def seed():
    conn = get_db_connection()
    c = conn.cursor()
    
    print(f"Seeding {len(products)} products...")
    
    added = 0
    skipped = 0
    
    for p in products:
        # Check if exists
        check_query = "SELECT id FROM known_products WHERE name = %s" if not USING_SQLITE else "SELECT id FROM known_products WHERE name = ?"
        c.execute(check_query, (p["n"],))
        if c.fetchone():
            skipped += 1
            continue
            
        # Insert
        aliases_json = json.dumps(p["a"], ensure_ascii=False)
        
        if USING_SQLITE:
            query = """
                INSERT INTO known_products (name, calories, proteins, fats, carbs, weight_grams, unit, aliases)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """
            c.execute(query, (p["n"], p["c"], p["p"], p["f"], p["cb"], p["w"], p["u"], aliases_json))
        else:
            query = """
                INSERT INTO known_products (name, calories, proteins, fats, carbs, weight_grams, unit, aliases)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """
            c.execute(query, (p["n"], p["c"], p["p"], p["f"], p["cb"], p["w"], p["u"], aliases_json))
        added += 1
        
    conn.commit()
    conn.close()
    print(f"Done! Added: {added}, Skipped: {skipped}")

if __name__ == "__main__":
    seed()
