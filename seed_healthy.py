import os
import sys
import json
import sqlite3
import psycopg2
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

# --- HEALTHY STANDARDS LIST ---
# Sources: USDA / Official Guidelines (approximate averages)
# Calorie values are per portion size defined in weight_grams, but here we store standard items.
# Logic in main.py usually takes these values as reference. 
# Wait, main.py logic: result["calories"] = db_product["calories"].
# But db_product["calories"] is for specific weight_grams stored in DB?
# Let's check seed_products.py: 
# {"n": "Mars (std)", "c": 227, "w": 50} -> 227kcal for 50g.
# If I have Rice, I should probably store it per 100g? 
# No, the system seems to rely on specific units.
# BUT, for generic food like "Rice", the user might eat 200g.
# If I store "Rice (100g)" with 130kcal (boiled), and user eats 200g...
# The current system in main.py:
# result["calories"] = db_product["calories"]
# result["estimated_weight_grams"] = db_product["weight_grams"]
# It literally hardcodes the weight from DB!
# This is fine for "Snickers" (fixed size), but BAD for "Rice".
# However, the user wants "Healthy Standards" in DB.
# For now, I will add them as "100g" standards.
# And I might need to adjust main.py to scale if weight is provided?
# Currently main.py DOES NOT scale. It just replaces.
# This is a limitation. But I will follow the instruction to ADD them.
# Maybe I should add common portion sizes? "Rice (Portion 200g)"?
# Or better: "Rice (100g)" and "Buckwheat (100g)". 
# If AI detects "Buckwheat", it maps to this.
# Let's stick to 100g for base products to be safe, or a standard portion (e.g. 150-200g).
# Let's use 100g for base analysis and maybe later we improve scaling.
# Actually, for the "Seed" task, I will add "Standard Portion" entries.
# e.g. "Rice (Boiled)" -> 150g (Standard side dish).

products = [
    # --- GROATS & GRAINS (Cooked) ---
    {"n": "Гречка (отварная)", "c": 110, "p": 4, "f": 1, "cb": 21, "w": 100, "u": "100г", "a": ["гречка", "buckwheat", "гречневая каша"]},
    {"n": "Рис белый (отварной)", "c": 130, "p": 2, "f": 0, "cb": 28, "w": 100, "u": "100г", "a": ["рис", "rice", "белый рис"]},
    {"n": "Овсянка (на воде)", "c": 88, "p": 3, "f": 1, "cb": 15, "w": 100, "u": "100г", "a": ["овсянка", "oats", "овсяная каша"]},
    {"n": "Макароны (отварные)", "c": 157, "p": 6, "f": 1, "cb": 31, "w": 100, "u": "100г", "a": ["макароны", "pasta", "спагетти"]},
    
    # --- EGGS ---
    {"n": "Яйцо куриное (C1)", "c": 70, "p": 6, "f": 5, "cb": 0, "w": 55, "u": "шт", "a": ["яйцо", "egg", "яйца"]},
    {"n": "Яичница (2 яйца)", "c": 160, "p": 12, "f": 12, "cb": 1, "w": 110, "u": "порция", "a": ["яичница", "fried eggs"]},
    {"n": "Омлет (2 яйца + молоко)", "c": 180, "p": 14, "f": 13, "cb": 3, "w": 150, "u": "порция", "a": ["омлет", "omlet"]},

    # --- MEAT & POULTRY (Cooked/Ready) ---
    {"n": "Грудка индейки (отварная)", "c": 104, "p": 24, "f": 1, "cb": 0, "w": 100, "u": "100г", "a": ["индейка", "грудка индейки", "turkey", "turkey breast", "indeyka", "индейка грудка"]},
    {"n": "Куриная грудка (отварная)", "c": 165, "p": 31, "f": 4, "cb": 0, "w": 100, "u": "100г", "a": ["куриная грудка", "chicken breast", "курица грудка"]},
    {"n": "Курица (жареная)", "c": 240, "p": 26, "f": 14, "cb": 0, "w": 100, "u": "100г", "a": ["жареная курица", "fried chicken"]},
    {"n": "Говядина (тушеная)", "c": 250, "p": 26, "f": 15, "cb": 0, "w": 100, "u": "100г", "a": ["говядина", "beef"]},
    {"n": "Котлета (домашняя)", "c": 280, "p": 15, "f": 20, "cb": 10, "w": 100, "u": "шт", "a": ["котлета", "cutlet"]},

    # --- FRUITS & VEGETABLES ---
    # Banana: ~89 kcal/100g, avg banana 120g = 107 kcal
    {"n": "Банан", "c": 107, "p": 1, "f": 0, "cb": 27, "w": 120, "u": "шт", "a": ["банан", "banana"]},
    # Apple: ~52 kcal/100g, avg apple 180g = 94 kcal
    {"n": "Яблоко", "c": 94, "p": 0, "f": 0, "cb": 25, "w": 180, "u": "шт", "a": ["яблоко", "apple"]},
    {"n": "Огурец", "c": 15, "p": 1, "f": 0, "cb": 3, "w": 100, "u": "шт", "a": ["огурец", "cucumber"]},
    {"n": "Помидор", "c": 20, "p": 1, "f": 0, "cb": 4, "w": 100, "u": "шт", "a": ["помидор", "tomato"]},
    {"n": "Салат овощной (масло)", "c": 90, "p": 1, "f": 8, "cb": 4, "w": 150, "u": "порция", "a": ["салат", "salad", "овощной салат"]}
]

def seed():
    conn = get_db_connection()
    c = conn.cursor()
    
    print(f"Seeding {len(products)} healthy products...")
    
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
