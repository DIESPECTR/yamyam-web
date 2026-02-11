"""
Seed script for branded packaged products.
Each size variant is a separate record for accurate lookup.
"""
import os
import json
import sqlite3
import psycopg2
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
USING_SQLITE = not DATABASE_URL or "sqlite" in DATABASE_URL

def get_db_connection():
    if USING_SQLITE:
        return sqlite3.connect("khrum.db")
    else:
        return psycopg2.connect(DATABASE_URL, sslmode='require')

# Branded packaged products with size variants
# Format: (name, calories, proteins, fats, carbs, weight_grams, unit, aliases_json, is_branded_packaged)
BRANDED_PRODUCTS = [
    # === SNICKERS ===
    ("Snickers", 250, 4, 12, 32, 52, "шт", '["сникерс", "snickers"]', True),
    ("Snickers большой", 400, 7, 20, 51, 80, "шт", '["сникерс большой", "snickers king size", "snickers big", "сникерс кинг сайз"]', True),
    ("Snickers мини", 95, 2, 5, 12, 20, "шт", '["сникерс мини", "snickers mini", "сникерс маленький"]', True),
    
    # === MARS ===
    ("Mars", 228, 2, 9, 35, 51, "шт", '["марс"]', True),
    ("Mars большой", 358, 3, 14, 55, 80, "шт", '["марс большой", "mars king size", "mars big", "марс кинг сайз"]', True),
    ("Mars мини", 97, 1, 4, 15, 22, "шт", '["марс мини", "mars mini", "марс маленький"]', True),
    
    # === TWIX ===
    ("Twix", 250, 2, 12, 33, 50, "шт", '["твикс"]', True),
    ("Twix большой", 400, 4, 20, 52, 80, "шт", '["твикс большой", "twix king size", "twix big", "твикс кинг сайз"]', True),
    ("Twix мини", 100, 1, 5, 13, 20, "шт", '["твикс мини", "twix mini", "твикс маленький"]', True),
    
    # === BOUNTY ===
    ("Bounty", 279, 2, 15, 32, 57, "шт", '["баунти"]', True),
    ("Bounty большой", 392, 3, 21, 45, 80, "шт", '["баунти большой", "bounty king size", "баунти кинг сайз"]', True),
    ("Bounty мини", 98, 1, 5, 11, 20, "шт", '["баунти мини", "bounty mini", "баунти маленький"]', True),
    
    # === MILKY WAY ===
    ("Milky Way", 117, 1, 4, 18, 26, "шт", '["милки вей", "milky way"]', True),
    ("Milky Way большой", 180, 2, 7, 28, 40, "шт", '["милки вей большой", "milky way big"]', True),
    
    # === KIT KAT ===
    ("KitKat", 233, 3, 12, 28, 45, "шт", '["кит кат", "kitkat", "kit kat"]', True),
    ("KitKat большой", 350, 5, 18, 42, 68, "шт", '["кит кат большой", "kitkat big", "kit kat king size"]', True),
    ("KitKat мини", 106, 1, 5, 13, 20, "шт", '["кит кат мини", "kitkat mini"]', True),
    
    # === M&M's ===
    ("M&M's", 240, 2, 10, 34, 45, "шт", '["эмэндэмс", "m&ms", "ммдемс", "эм энд эмс"]', True),
    ("M&M's большой", 480, 5, 20, 68, 90, "шт", '["эмэндэмс большой", "m&ms big"]', True),
    
    # === COCA-COLA ===
    ("Coca-Cola 0.33л", 139, 0, 0, 35, 330, "мл", '["кола", "coca cola", "кока-кола", "кока кола 0.33", "кола маленькая"]', True),
    ("Coca-Cola 0.5л", 210, 0, 0, 53, 500, "мл", '["кола 0.5", "coca cola 0.5", "кока-кола 0.5", "кола пол литра"]', True),
    ("Coca-Cola 1л", 420, 0, 0, 106, 1000, "мл", '["кола литр", "coca cola 1l", "кока-кола литр"]', True),
    ("Coca-Cola Zero 0.5л", 0, 0, 0, 0, 500, "мл", '["кола зеро", "coca cola zero", "кока-кола зеро", "кола без сахара"]', True),
    
    # === PEPSI ===
    ("Pepsi 0.5л", 215, 0, 0, 54, 500, "мл", '["пепси", "pepsi", "пепси 0.5"]', True),
    ("Pepsi 1л", 430, 0, 0, 108, 1000, "мл", '["пепси литр", "pepsi 1l"]', True),
    
    # === FANTA ===
    ("Fanta 0.5л", 210, 0, 0, 52, 500, "мл", '["фанта", "fanta", "фанта 0.5"]', True),
    
    # === SPRITE ===
    ("Sprite 0.5л", 200, 0, 0, 50, 500, "мл", '["спрайт", "sprite", "спрайт 0.5"]', True),
    
    # === RED BULL ===
    ("Red Bull", 112, 0, 0, 28, 250, "мл", '["ред булл", "red bull", "редбул", "энергетик"]', True),
    ("Red Bull большой", 180, 0, 0, 45, 400, "мл", '["ред булл большой", "red bull big"]', True),
    
    # === CHIPS ===
    ("Lay's 80г", 424, 5, 26, 42, 80, "шт", '["лейс", "lays", "чипсы лейс"]', True),
    ("Lay's 150г", 795, 10, 49, 79, 150, "шт", '["лейс большой", "lays big", "чипсы лейс большой"]', True),
    ("Pringles 165г", 891, 7, 54, 90, 165, "шт", '["принглс", "pringles", "чипсы принглс"]', True),
    
    # === OREO ===
    ("Oreo", 160, 2, 7, 24, 36, "шт", '["орео", "oreo", "печенье орео"]', True),
    ("Oreo большой", 267, 3, 11, 40, 60, "шт", '["орео большой", "oreo big"]', True),
    
    # === NUTELLA ===
    ("Nutella 180г", 963, 11, 56, 101, 180, "шт", '["нутелла", "nutella", "нутелла маленькая"]', True),
    ("Nutella 350г", 1873, 21, 109, 196, 350, "шт", '["нутелла большая", "nutella big"]', True),
    
    # === KINDER ===
    ("Kinder Bueno", 245, 4, 15, 23, 43, "шт", '["киндер буэно", "kinder bueno", "буэно"]', True),
    ("Kinder Surprise", 110, 2, 7, 10, 20, "шт", '["киндер сюрприз", "kinder surprise", "киндер яйцо"]', True),
    ("Kinder Chocolate", 126, 2, 8, 12, 23, "шт", '["киндер шоколад", "kinder chocolate"]', True),
    
    # === RAFFAELLO ===
    ("Raffaello", 62, 1, 5, 4, 10, "шт", '["рафаэлло", "raffaello", "конфета рафаэлло"]', True),
    ("Raffaello коробка 150г", 930, 10, 70, 60, 150, "шт", '["рафаэлло коробка", "raffaello box"]', True),
    
    # === FERRERO ROCHER ===
    ("Ferrero Rocher", 75, 1, 5, 6, 12, "шт", '["ферреро", "ferrero rocher", "ферреро роше", "конфета ферреро"]', True),
]

def seed_branded_products():
    conn = get_db_connection()
    c = conn.cursor()
    
    # Clear existing branded products
    if USING_SQLITE:
        c.execute("DELETE FROM known_products WHERE is_branded_packaged = 1")
    else:
        c.execute("DELETE FROM known_products WHERE is_branded_packaged = TRUE")
    
    # Insert new products
    for product in BRANDED_PRODUCTS:
        name, calories, proteins, fats, carbs, weight, unit, aliases, is_branded = product
        
        if USING_SQLITE:
            c.execute("""
                INSERT INTO known_products 
                (name, calories, proteins, fats, carbs, weight_grams, unit, aliases, is_branded_packaged)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (name, calories, proteins, fats, carbs, weight, unit, aliases, 1 if is_branded else 0))
        else:
            c.execute("""
                INSERT INTO known_products 
                (name, calories, proteins, fats, carbs, weight_grams, unit, aliases, is_branded_packaged)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, (name, calories, proteins, fats, carbs, weight, unit, aliases, is_branded))
    
    conn.commit()
    conn.close()
    
    print(f"✅ Seeded {len(BRANDED_PRODUCTS)} branded products")

# Additional Russian protein products
RUSSIAN_PROTEIN_PRODUCTS = [
    # EXPONENTA - High protein drinks
    ("Exponenta протеиновый напиток", 110, 25, 0, 3, 270, "мл", '["экспонента", "exponenta", "експонента", "экспонента протеин", "exponenta high pro", "экспонента хай про"]', True),
    ("Exponenta Bio", 95, 20, 0, 5, 270, "мл", '["экспонента био", "exponenta bio"]', True),
    
    # EPICA - High protein yogurts
    ("Epica протеиновый йогурт", 130, 14, 4, 8, 130, "г", '["эпика", "epica", "епика", "эпика протеин", "epica protein"]', True),
    ("Epica творожный десерт", 140, 12, 5, 12, 130, "г", '["эпика творожный", "epica творог"]', True),
    
    # DANISSIMO - Protein desserts
    ("Danissimo протеиновый", 150, 12, 5, 14, 130, "г", '["даниссимо", "danissimo", "данисимо", "даниссимо протеин"]', True),
    ("Danissimo творожный", 180, 8, 8, 18, 130, "г", '["даниссимо творожный", "danissimo творог"]', True),
    
    # EHRMANN High Protein
    ("Ehrmann High Protein пудинг", 140, 20, 3, 8, 200, "г", '["эрманн", "ehrmann", "эрман", "ehrmann protein", "эрманн протеин", "эрманн пудинг"]', True),
    ("Ehrmann High Protein йогурт", 120, 18, 2, 7, 200, "г", '["эрманн йогурт", "ehrmann yogurt"]', True),
    
    # ПРОСТОКВАШИНО Protein
    ("Простоквашино Protein", 100, 15, 2, 6, 200, "г", '["простоквашино протеин", "простоквашино protein"]', True),
    
    # АКТИВИА Protein
    ("Активиа протеиновая", 110, 12, 3, 8, 130, "г", '["активиа протеин", "activia protein", "активия протеин"]', True),
    
    # ЧУДО Protein
    ("Чудо протеиновый коктейль", 130, 15, 3, 10, 260, "мл", '["чудо протеин", "чудо protein", "чудо коктейль"]', True),
    
    # BioBalance
    ("BioBalance протеиновый", 90, 12, 2, 6, 130, "г", '["биобаланс", "biobalance", "био баланс протеин"]', True),
]

# Extend main list with Russian protein products
BRANDED_PRODUCTS.extend(RUSSIAN_PROTEIN_PRODUCTS)

if __name__ == "__main__":
    seed_branded_products()
