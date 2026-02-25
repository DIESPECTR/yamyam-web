import os
import io
import sys
from pathlib import Path

# Add current directory to path to ensure imports work both from root and backend/ dir
sys.path.append(str(Path(__file__).parent))

import json
import uvicorn
import hmac
import hashlib
from urllib.parse import parse_qsl
from datetime import datetime, timedelta
from typing import Optional, Union
from pydantic import BaseModel
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Safe Import for ClaudeClient
try:
    from claude_client import ClaudeClient
except ImportError:
    print("WARNING: ClaudeClient could not be imported (missing dependencies?)")
    ClaudeClient = None
except Exception as e:
    print(f"WARNING: ClaudeClient import error: {e}")
    ClaudeClient = None

from models import UserProfile

# Database imports
import sqlite3
import psycopg2
from collections import defaultdict
import time

# Simple in-memory rate limiter
class RateLimiter:
    def __init__(self):
        self.requests = defaultdict(list)
    
    def is_allowed(self, user_id: str, limit: int = 30, window: int = 3600) -> bool:
        """Check if user is within rate limit (default: 30 requests per hour)"""
        now = time.time()
        # Clean old requests
        self.requests[user_id] = [t for t in self.requests[user_id] if now - t < window]
        # Check limit
        if len(self.requests[user_id]) >= limit:
            return False
        # Record request
        self.requests[user_id].append(now)
        return True

rate_limiter = RateLimiter()

# Aiogram imports (Optional for basic API, required for Bot)
try:
    from aiogram import Bot, Dispatcher, F, types
    from aiogram.filters import CommandStart
    from aiogram.types import Message
    AIOGRAM_AVAILABLE = True
except ImportError:
    print("WARNING: aiogram not installed. Bot logic will be disabled.")
    AIOGRAM_AVAILABLE = False
    # Mock classes to prevent runtime errors in type hints if used
    class Message: pass
    class Bot: pass
    class Dispatcher: pass

load_dotenv()

app = FastAPI(title="YamYam API", description="Backend for YamYam AI Calorie Tracker")

# Database Setup
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    print("CRITICAL: DATABASE_URL environment variable is NOT SET!")
    print("Please add DATABASE_URL to your Railway/Render environment variables.")
    # NO HARDCODED FALLBACK - this is a security risk and causes confusion

BOT_TOKEN = os.getenv("BOT_TOKEN")
USING_SQLITE = False

if not DATABASE_URL:
    print("CRITICAL WARNING: DATABASE_URL not found!")
    # In production (Railway/Render), we usually WANT to crash if DB is missing to avoid data loss.
    if os.getenv("RAILWAY_ENVIRONMENT") or os.getenv("RENDER") or os.getenv("yamyam-backend"): 
        print("ERROR: Running in Cloud but no DATABASE_URL set. Exiting to prevent data loss.")
        sys.exit(1)
    
    print("Falling back to local SQLite for development...")
    USING_SQLITE = True
elif "sqlite" in DATABASE_URL:
    print("WARNING: DATABASE_URL starts with 'sqlite'. forcing SQLite mode.")
    USING_SQLITE = True
else:
    print("✅ DATABASE_URL found. Using PostgreSQL.")

def get_db_connection():
    if USING_SQLITE:
        conn = sqlite3.connect("khrum.db")
        return conn
    else:
        try:
            # Supabase Transaction Pooler (port 6543) requires prepared statements to be disabled usually, 
            # or usage of session pooler (port 5432).
            # For transaction pooler, we might need 'sslmode=require'.
            # Also, 'postgres.vwnhqdhqaioybakqceaf' is the user, but the host is 'aws-1-eu-west-1.pooler.supabase.com'.
            # Connection string looks correct.
            conn = psycopg2.connect(DATABASE_URL, sslmode='require')
            return conn
        except Exception as e:
            print(f"Database connection error: {e}")
            raise e

def run_sql(c, query, params=None):
    """Helper to handle query parameter syntax differences (%s vs ?)"""
    if params is None:
        params = ()
        
    if USING_SQLITE:
        # SQLite uses ? for placeholders
        query = query.replace("%s", "?")
        # Also fix SERIAL -> INTEGER PRIMARY KEY AUTOINCREMENT in CREATE statements if any (handled in init mostly)
        c.execute(query, params)
    else:
        # Postgres uses %s
        c.execute(query, params)

class MealEntry(BaseModel):
    user_id: str
    name: str
    calories: int
    proteins: int = 0
    fats: int = 0
    carbs: int = 0
    weight_grams: Optional[int] = None
    date: str  # ISO Format
    type: str # breakfast/lunch/etc
    analysis: Optional[str] = None
    # AI tracking fields (Phase 1: Closed Beta)
    ai_calories: Optional[int] = None
    ai_proteins: Optional[int] = None
    ai_fats: Optional[int] = None
    ai_carbs: Optional[int] = None

class WeighInRequest(BaseModel):
    user_id: str
    weight: float

# ... (init_db function update) ...
def init_db():
    try:
        conn = get_db_connection()
        c = conn.cursor()
        
        # Users Table
        users_query = '''
            CREATE TABLE IF NOT EXISTS users (
                user_id TEXT PRIMARY KEY, 
                profile_data TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                is_premium BOOLEAN DEFAULT FALSE,
                subscription_end_date TIMESTAMP,
                last_weigh_in_date TIMESTAMP
            )
        '''
        c.execute(users_query)
        
        # Migration: Add column if not exists
        try:
            if USING_SQLITE:
                # SQLite ALTER TABLE is limited, handle carefully
                try:
                    c.execute("ALTER TABLE users ADD COLUMN last_weigh_in_date TIMESTAMP")
                except: pass
                try:
                    c.execute("ALTER TABLE users ADD COLUMN target_weight REAL")
                except: pass
                try:
                    c.execute("ALTER TABLE users ADD COLUMN target_date TIMESTAMP")
                except: pass
                try:
                    c.execute("ALTER TABLE users ADD COLUMN current_streak INTEGER DEFAULT 0")
                except: pass
                try:
                    c.execute("ALTER TABLE users ADD COLUMN longest_streak INTEGER DEFAULT 0")
                except: pass
                try:
                    c.execute("ALTER TABLE users ADD COLUMN last_meal_date DATE")
                except: pass
            else:
                c.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS last_weigh_in_date TIMESTAMP")
                c.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS target_weight REAL")
                c.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS target_date TIMESTAMP")
                c.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS current_streak INTEGER DEFAULT 0")
                c.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS longest_streak INTEGER DEFAULT 0")
                c.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS last_meal_date DATE")
        except Exception:
            pass # Column likely exists

        # Weight History Table
        if USING_SQLITE:
             c.execute('''
                CREATE TABLE IF NOT EXISTS weight_history (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id TEXT,
                    weight REAL,
                    date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
        else:
            c.execute('''
                CREATE TABLE IF NOT EXISTS weight_history (
                    id SERIAL PRIMARY KEY,
                    user_id TEXT,
                    weight REAL,
                    date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
        
        c.execute('CREATE INDEX IF NOT EXISTS idx_weight_user ON weight_history(user_id, date);')

        # Meals Table
        if USING_SQLITE:
             c.execute('''
                CREATE TABLE IF NOT EXISTS meals (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id TEXT,
                    name TEXT,
                    calories INTEGER,
                    proteins INTEGER DEFAULT 0,
                    fats INTEGER DEFAULT 0,
                    carbs INTEGER DEFAULT 0,
                    weight_grams INTEGER,
                    meal_date TIMESTAMP,
                    meal_type TEXT,
                    analysis_text TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
        else:
            c.execute('''
                CREATE TABLE IF NOT EXISTS meals (
                    id SERIAL PRIMARY KEY,
                    user_id TEXT,
                    name TEXT,
                    calories INTEGER,
                    proteins INTEGER DEFAULT 0,
                    fats INTEGER DEFAULT 0,
                    carbs INTEGER DEFAULT 0,
                    weight_grams INTEGER,
                    meal_date TIMESTAMP,
                    meal_type TEXT,
                    analysis_text TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
        
        c.execute('CREATE INDEX IF NOT EXISTS idx_meals_user_date ON meals(user_id, meal_date);')
        
        # Known Products Table (for accurate branded product data)
        if USING_SQLITE:
            c.execute('''
                CREATE TABLE IF NOT EXISTS known_products (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    calories INTEGER NOT NULL,
                    proteins INTEGER DEFAULT 0,
                    fats INTEGER DEFAULT 0,
                    carbs INTEGER DEFAULT 0,
                    weight_grams INTEGER,
                    unit TEXT DEFAULT 'шт',
                    aliases TEXT,
                    is_branded_packaged BOOLEAN DEFAULT FALSE,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
        else:
            c.execute('''
                CREATE TABLE IF NOT EXISTS known_products (
                    id SERIAL PRIMARY KEY,
                    name TEXT NOT NULL,
                    calories INTEGER NOT NULL,
                    proteins INTEGER DEFAULT 0,
                    fats INTEGER DEFAULT 0,
                    carbs INTEGER DEFAULT 0,
                    weight_grams INTEGER,
                    unit TEXT DEFAULT 'шт',
                    aliases TEXT,
                    is_branded_packaged BOOLEAN DEFAULT FALSE,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
        
        c.execute('CREATE INDEX IF NOT EXISTS idx_products_name ON known_products(name);')
        
        # Migration: Add is_branded_packaged column to known_products
        try:
            if USING_SQLITE:
                try: c.execute("ALTER TABLE known_products ADD COLUMN is_branded_packaged BOOLEAN DEFAULT FALSE")
                except: pass
            else:
                c.execute("ALTER TABLE known_products ADD COLUMN IF NOT EXISTS is_branded_packaged BOOLEAN DEFAULT FALSE")
        except Exception:
            pass
        
        # Migration: Add AI tracking columns to meals table
        try:
            if USING_SQLITE:
                try: c.execute("ALTER TABLE meals ADD COLUMN ai_calories INTEGER")
                except: pass
                try: c.execute("ALTER TABLE meals ADD COLUMN ai_proteins INTEGER")
                except: pass
                try: c.execute("ALTER TABLE meals ADD COLUMN ai_fats INTEGER")
                except: pass
                try: c.execute("ALTER TABLE meals ADD COLUMN ai_carbs INTEGER")
                except: pass
                try: c.execute("ALTER TABLE meals ADD COLUMN was_edited BOOLEAN DEFAULT FALSE")
                except: pass
            else:
                c.execute("ALTER TABLE meals ADD COLUMN IF NOT EXISTS ai_calories INTEGER")
                c.execute("ALTER TABLE meals ADD COLUMN IF NOT EXISTS ai_proteins INTEGER")
                c.execute("ALTER TABLE meals ADD COLUMN IF NOT EXISTS ai_fats INTEGER")
                c.execute("ALTER TABLE meals ADD COLUMN IF NOT EXISTS ai_carbs INTEGER")
                c.execute("ALTER TABLE meals ADD COLUMN IF NOT EXISTS was_edited BOOLEAN DEFAULT FALSE")
        except Exception as e:
            print(f"Migration note (AI columns): {e}")
        
        conn.commit()
        conn.close()
        print(f"Database initialized successfully ({'SQLite' if USING_SQLITE else 'PostgreSQL'}).")
    except Exception as e:
        print(f"Failed to initialize database: {e}")

# Initialize DB on startup
init_db()

# Seed branded products on startup (if not already seeded)
def seed_branded_products_on_startup():
    """Auto-seed branded products if table is empty or has no branded items"""
    try:
        conn = get_db_connection()
        c = conn.cursor()
        
        # Check if we have branded products
        if USING_SQLITE:
            run_sql(c, "SELECT COUNT(*) FROM known_products WHERE is_branded_packaged = 1")
        else:
            run_sql(c, "SELECT COUNT(*) FROM known_products WHERE is_branded_packaged = TRUE")
        
        count = c.fetchone()[0]
        conn.close()
        
        if count == 0:
            print("🔄 No branded products found, seeding...")
            from seed_branded_products import seed_branded_products
            seed_branded_products()
        else:
            print(f"✅ {count} branded products already in DB")
    except Exception as e:
        print(f"⚠️ Branded products seed check failed: {e}")

seed_branded_products_on_startup()

# CORS setup - Closed Beta (specific origins)
ALLOWED_ORIGINS = [
    "https://appealing-integrity-production.up.railway.app",
    "https://khrum-frontend.up.railway.app",
    "https://khrum.up.railway.app",
    "https://web.telegram.org",
    "https://telegram.org",
    # Dev origins
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize AI Client
try:
    claude_client = ClaudeClient()
    print("✅ Claude AI Client initialized successfully")
except Exception as e:
    print(f"❌ CRITICAL: Claude Client failed to init: {e}")
    print("   Make sure ANTHROPIC_API_KEY is set in Railway environment variables!")
    claude_client = None

# --- Product Lookup ---

def lookup_product(name: str) -> Optional[dict]:
    """
    Search for a product in known_products table by name or aliases.
    Returns product data if found, None otherwise.
    """
    if not name:
        return None
    
    search_name = name.lower().strip()
    
    try:
        conn = get_db_connection()
        c = conn.cursor()
        
        # Search by exact name match (case-insensitive)
        if USING_SQLITE:
            run_sql(c, "SELECT name, calories, proteins, fats, carbs, weight_grams, unit, is_branded_packaged FROM known_products WHERE LOWER(name) = ?", (search_name,))
        else:
            run_sql(c, "SELECT name, calories, proteins, fats, carbs, weight_grams, unit, is_branded_packaged FROM known_products WHERE LOWER(name) = %s", (search_name,))
        
        row = c.fetchone()
        is_branded = False
        
        if not row:
            # Search in aliases (JSON array stored as text)
            if USING_SQLITE:
                run_sql(c, "SELECT name, calories, proteins, fats, carbs, weight_grams, unit, aliases, is_branded_packaged FROM known_products WHERE aliases IS NOT NULL")
            else:
                run_sql(c, "SELECT name, calories, proteins, fats, carbs, weight_grams, unit, aliases, is_branded_packaged FROM known_products WHERE aliases IS NOT NULL")
            
            rows = c.fetchall()
            for r in rows:
                aliases_json = r[7]
                if aliases_json:
                    try:
                        aliases = json.loads(aliases_json)
                        if any(search_name in alias.lower() or alias.lower() in search_name for alias in aliases):
                            row = r[:7]
                            is_branded = r[8] or False
                            break
                    except:
                        pass
        else:
            is_branded = row[7] or False
        
        conn.close()
        
        if row:
            return {
                "name": row[0],
                "calories": row[1],
                "proteins": row[2],
                "fats": row[3],
                "carbs": row[4],
                "weight_grams": row[5],
                "unit": row[6],
                "is_branded_packaged": is_branded
            }
        
        return None
        
    except Exception as e:
        print(f"Product lookup error: {e}")
        return None


def lookup_branded_product_for_text(description: str) -> Optional[dict]:
    """
    Search for branded packaged products by text description.
    Handles size variants like "сникерс большой", "mars king size".
    Returns product data if found branded match, None otherwise.
    """
    if not description:
        return None
    
    search_text = description.lower().strip()
    
    try:
        conn = get_db_connection()
        c = conn.cursor()
        
        # Get all branded products
        if USING_SQLITE:
            run_sql(c, "SELECT name, calories, proteins, fats, carbs, weight_grams, unit, aliases FROM known_products WHERE is_branded_packaged = 1")
        else:
            run_sql(c, "SELECT name, calories, proteins, fats, carbs, weight_grams, unit, aliases FROM known_products WHERE is_branded_packaged = TRUE")
        
        rows = c.fetchall()
        conn.close()
        
        best_match = None
        best_score = 0
        
        for row in rows:
            product_name = row[0].lower()
            aliases_json = row[7]
            
            # Check name match
            score = 0
            if product_name in search_text or search_text in product_name:
                score = len(product_name)  # Longer match = better
            
            # Check aliases
            if aliases_json:
                try:
                    aliases = json.loads(aliases_json)
                    for alias in aliases:
                        alias_lower = alias.lower()
                        if alias_lower in search_text or search_text in alias_lower:
                            score = max(score, len(alias_lower))
                except:
                    pass
            
            if score > best_score:
                best_score = score
                best_match = {
                    "name": row[0],
                    "calories": row[1],
                    "proteins": row[2],
                    "fats": row[3],
                    "carbs": row[4],
                    "weight_grams": row[5],
                    "unit": row[6],
                    "is_branded_packaged": True
                }
        
        return best_match
        
    except Exception as e:
        print(f"Branded product lookup error: {e}")
        return None


# --- Security & Helpers ---

def validate_telegram_data(init_data: str) -> bool:
    """
    Validates the initData string received from Telegram WebApp.
    Returns True if valid, False otherwise.
    """
    if not BOT_TOKEN:
        print("Warning: BOT_TOKEN not set, skipping validation (INSECURE)")
        return True # Fallback for dev, but highly unsafe for prod

    try:
        # TEMP DEBUG PRINTS
        # print(f"TEMP DEBUG: Checking init_data length: {len(init_data)}")
        
        parsed_data = dict(parse_qsl(init_data))
        if "hash" not in parsed_data:
            return False

        hash_check = parsed_data.pop("hash")
        data_check_string = "\n".join(f"{k}={v}" for k, v in sorted(parsed_data.items()))
        
        secret_key = hmac.new(b"WebAppData", BOT_TOKEN.encode(), hashlib.sha256).digest()
        calculated_hash = hmac.new(secret_key, data_check_string.encode(), hashlib.sha256).hexdigest()
        
        is_valid = calculated_hash == hash_check
        return is_valid
    except Exception as e:
        print(f"Validation error: {e}")
        return False

def check_subscription(user_id: str):
    """
    Returns True if user allows to proceed (Trial active OR Premium active).
    """
    try:
        conn = get_db_connection()
        c = conn.cursor()
        run_sql(c, "SELECT created_at, is_premium, subscription_end_date FROM users WHERE user_id=%s", (user_id,))
        row = c.fetchone()
        conn.close()

        if not row:
            # New user logic handled in update_profile, but for check lets be lenient for now 
            # or return False to force onboarding.
            return True, "New user (grace period)" 

        created_at, is_premium, sub_end_date = row
        
        # SQLite returns strings for dates usually, need parsing if strict
        if isinstance(created_at, str):
             try: created_at = datetime.fromisoformat(created_at)
             except: created_at = datetime.now() # Fallback

        if isinstance(sub_end_date, str):
             try: sub_end_date = datetime.fromisoformat(sub_end_date)
             except: pass
        
        # 1. Check Premium
        if is_premium:
            if sub_end_date and sub_end_date < datetime.now():
                 return False, "Premium subscription expired."
            return True, "Premium active."

        # 2. DEV OVERRIDE for Test User
        if user_id == 'test_user_1' or user_id == '12345':
            return True, "Dev access."

        # 3. Check Trial (BETA MODE: ALL ALLOWED)
        # We temporarily disable strict trial check because payments are not connected yet.
        return True, "Beta Access (Unlimited)"

        # ORIGINAL LOGIC (Commented out):
        # if not created_at:
        #      created_at = datetime.now() - timedelta(days=100) 
        # trial_end = created_at + timedelta(days=3)
        # if datetime.now() < trial_end:
        #    return True, "Trial active."
        # return False, "Trial expired. Please upgrade."

    except Exception as e:
        print(f"Auth Check Error: {e}")
        # Fail open or closed? Let's fail closed for safety.
        return False, "System error checking subscription."

# --- Bot Logic ---
# Imports are handled at top of file

# Initialize Bot and Dispatcher
if BOT_TOKEN and AIOGRAM_AVAILABLE:
    bot = Bot(token=BOT_TOKEN)
    dp = Dispatcher()
else:
    bot = None
    dp = None
    if not BOT_TOKEN:
        print("WARNING: BOT_TOKEN not set. Bot logic disabled.")
    if not AIOGRAM_AVAILABLE:
        print("WARNING: aiogram not available. Bot logic disabled.")

@app.post("/webhook")
async def telegram_webhook(update: dict):
    if not dp or not bot:
        return {"status": "error", "message": "Bot not initialized"}
    
    try:
        # Manually create Update object from dict
        telegram_update = types.Update(**update)
        await dp.feed_update(bot, telegram_update)
        return {"status": "ok"}
    except Exception as e:
        print(f"Webhook Error: {e}")
        return {"status": "error", "message": str(e)}

# --- Handlers ---

if dp:
    @dp.message(CommandStart())
    async def command_start_handler(message: Message) -> None:
        await message.answer(f"Привет, {message.from_user.full_name}! 👋\n\nЯ помогу тебе считать калории. Просто отправь мне фото еды 📸.")

    @dp.message(F.photo)
    async def handle_photo(message: Message):
        user_id = str(message.from_user.id)
        
        # 1. Notify user
        status_msg = await message.reply("⏳ Смотрю на еду... (анализ AI)")
        
        try:
            # 2. Download Photo
            photo = message.photo[-1]
            file_info = await bot.get_file(photo.file_id)
            photo_bytes = io.BytesIO()
            await bot.download_file(file_info.file_path, destination=photo_bytes)
            photo_data = photo_bytes.getvalue()
            
            # 3. Analyze via Claude
            if not claude_client:
                await status_msg.edit_text("❌ Ошибка: AI сервис не подключен.")
                return

            result = claude_client.analyze_food(
                image_bytes=photo_data,
                media_type="image/jpeg",
                user_hint=message.caption or "",
                weight_grams=None, # Optional
                user_goal="lose" # Default
            )
            
            # 4. Save to DB (Quick & Dirty Sync)
            # Re-using DB connection logic
            conn = get_db_connection()
            c = conn.cursor()
            
            # Parse results
            name = result.get('name', 'Unknown')
            calories = result.get('calories', 0)
            proteins = result.get('proteins', 0)
            fats = result.get('fats', 0)
            carbs = result.get('carbs', 0)
            analysis = result.get('analysis', '')
            
            meal_date = datetime.now()
            
            if USING_SQLITE:
                query = """
                    INSERT INTO meals 
                    (user_id, name, calories, proteins, fats, carbs, weight_grams, meal_date, meal_type, analysis_text)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """
                c.execute(query, (user_id, name, calories, proteins, fats, carbs, None, meal_date, 'snack', analysis))
            else:
                query = """
                    INSERT INTO meals 
                    (user_id, name, calories, proteins, fats, carbs, weight_grams, meal_date, meal_type, analysis_text)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """
                c.execute(query, (user_id, name, calories, proteins, fats, carbs, None, meal_date, 'snack', analysis))
                
            conn.commit()
            conn.close()
            
            # 5. Reply
            reply_text = (
                f"🍽 **{name}**\n\n"
                f"🔥 **{calories} ккал**\n"
                f"🥩 Б: {proteins}г | 🥑 Ж: {fats}г | 🍞 У: {carbs}г\n\n"
                f"📝 {analysis}\n\n"
                f"✅ _Сохранено в дневник_"
            )
            await status_msg.edit_text(reply_text, parse_mode="Markdown")
            
        except Exception as e:
            print(f"Photo Handler Error: {e}")
            await status_msg.edit_text(f"❌ Произошла ошибка: {str(e)}")



# --- API Endpoints ---

@app.get("/")
async def read_root():
    return {"status": "ok", "app": "Khrum API (SQLite Mode)" if USING_SQLITE else "Khrum API (PostgreSQL)"}

def calculate_smart_target(profile: UserProfile, tdee: float) -> int:
    """
    Calculates calorie target based on goal, target weight, and target date.
    Includes safety caps.
    """
    # 1. Base Logic (if no specific deadline)
    default_target = tdee
    if profile.goal == 'lose':
        default_target = tdee - 500
    elif profile.goal == 'gain':
        default_target = tdee + 500
    
    # 2. Smart Logic (Lose OR Gain)
    if profile.target_weight and profile.target_date:
        try:
            target_date_obj = datetime.strptime(profile.target_date.split('T')[0], '%Y-%m-%d')
            days_diff = (target_date_obj - datetime.now()).days
            
            if days_diff > 0:
                if profile.goal == 'lose':
                    kg_to_lose = profile.weight - profile.target_weight
                    if kg_to_lose > 0:
                        total_cals_burn = kg_to_lose * 7700
                        daily_deficit = total_cals_burn / days_diff
                        smart_target = tdee - daily_deficit
                        return int(max(smart_target, 1200)) # Safety Floor
                        
                elif profile.goal == 'gain':
                    kg_to_gain = profile.target_weight - profile.weight
                    if kg_to_gain > 0:
                        total_cals_surplus = kg_to_gain * 7700
                        daily_surplus = total_cals_surplus / days_diff
                        smart_target = tdee + daily_surplus
                        return int(min(smart_target, 5000)) # Safety Ceiling
                        
        except Exception as e:
            print(f"Smart Calc Error: {e}")
            
    return int(default_target)

@app.post("/user/update")
async def update_profile(profile: UserProfile, x_telegram_data: str = Header(None)):
    # Security Check
    if x_telegram_data and not validate_telegram_data(x_telegram_data):
         raise HTTPException(status_code=401, detail="Invalid Telegram Data")
    
    # Logic
    bmr = (10 * profile.weight) + (6.25 * profile.height) - (5 * profile.age)
    if profile.gender == 'male':
        bmr += 5
    else:
        bmr -= 161
    
    tdee = bmr * profile.activity
    
    profile.calorie_target = calculate_smart_target(profile, tdee)
    
    try:
        conn = get_db_connection()
        c = conn.cursor()
        
        # Sync last_weigh_in_date to column if present
        last_weigh_in = profile.last_weigh_in_date
        
        if USING_SQLITE:
             query = """
                INSERT INTO users (user_id, profile_data, last_weigh_in_date) 
                VALUES (?, ?, ?)
                ON CONFLICT(user_id) 
                DO UPDATE SET 
                    profile_data = excluded.profile_data,
                    last_weigh_in_date = excluded.last_weigh_in_date
            """
             run_sql(c, query, (profile.user_id, json.dumps(profile.dict()), last_weigh_in))
        else:
            query = """
                INSERT INTO users (user_id, profile_data, last_weigh_in_date) 
                VALUES (%s, %s, %s)
                ON CONFLICT (user_id) 
                DO UPDATE SET 
                    profile_data = EXCLUDED.profile_data,
                    last_weigh_in_date = EXCLUDED.last_weigh_in_date
            """
            run_sql(c, query, (profile.user_id, json.dumps(profile.dict()), last_weigh_in))
            
        conn.commit()
        conn.close()
        return {"status": "success", "profile": profile}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.get("/user/{user_id}")
async def get_profile(user_id: str, x_telegram_data: str = Header(None)):
    # Security Check (Optional for GET, but good practice)
    if x_telegram_data and not validate_telegram_data(x_telegram_data):
         raise HTTPException(status_code=401, detail="Invalid Telegram Data")

    try:
        conn = get_db_connection()
        c = conn.cursor()
        run_sql(c, "SELECT profile_data, is_premium, created_at FROM users WHERE user_id=%s", (user_id,))
        row = c.fetchone()
        conn.close()
        
        if row:
            profile_data = json.loads(row[0])
            profile_data['is_premium'] = row[1]
            return profile_data
        return {"error": "User not found"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.post("/analyze-food")
async def analyze_food(
    user_id: str = Form(...), 
    file: UploadFile = File(None),
    description: str = Form(None),
    grams: int = Form(None),
    plate_diameter_cm: int = Form(None),
    portion_size: str = Form(None),  # S/M/L - palm-based portion selector
    user_goal: str = Form("lose"),
    x_telegram_data: str = Header(None)
):
    # 1. Security Check (SOFT MODE - log but don't block during beta)
    # TODO: Enable strict mode after beta testing
    if x_telegram_data:
        is_valid = validate_telegram_data(x_telegram_data)
        if not is_valid:
            print(f"SECURITY WARNING: Invalid Telegram Data for user {user_id}")
            # Uncomment below line to enable strict validation:
            # raise HTTPException(status_code=401, detail="Invalid Telegram Data")

    # 1.5 Rate Limiting (30 AI requests per hour per user)
    if not rate_limiter.is_allowed(user_id, limit=30, window=3600):
        raise HTTPException(status_code=429, detail="Слишком много запросов. Попробуйте позже.")

    # 2. Validation
    if not file and not description:
        raise HTTPException(status_code=400, detail="Provide either a photo or a description")

    # 3. Check Subscription
    allowed, msg = check_subscription(user_id)
    if not allowed:
        raise HTTPException(status_code=403, detail=f"Subscription required: {msg}")

    # 4. Check AI Service
    if not claude_client:
        raise HTTPException(status_code=503, detail="AI Service unavailable")
    
    # 5. Process
    try:
        contents = None
        media_type = None
        
        if file:
            contents = await file.read()
            if len(contents) > 10 * 1024 * 1024: # 10MB
                 raise HTTPException(status_code=413, detail="File too large (max 10MB)")
            media_type = file.content_type

        result = claude_client.analyze_food(
            image_bytes=contents, 
            media_type=media_type,
            user_hint=description,
            weight_grams=grams,
            user_goal=user_goal,
            plate_diameter_cm=plate_diameter_cm,
            portion_size=portion_size
        )
        
        # --- DB Override Logic ---
        # RULE 1: For TEXT-ONLY input with branded products → use DB (exact package data)
        # RULE 2: For PHOTO with visible label → use DB if found
        # RULE 3: For everything else → trust AI
        
        food_name = result.get("food_name", "")
        is_package = result.get("is_package_label_visible", False)
        items = result.get("items", [])
        item_count = result.get("item_count", 1)
        has_multiple_items = len(items) > 1 or item_count > 1 or " с " in food_name or " и " in food_name
        is_text_only = not file and description  # User typed text without photo
        
        if has_multiple_items:
            print(f"Multiple items detected ({item_count} items: {food_name}), trusting AI: {result.get('calories')} kcal")
            result["from_database"] = False
            result["multi_item"] = True
        elif is_text_only:
            # TEXT-ONLY: Check if it's a branded packaged product
            branded_product = lookup_branded_product_for_text(description)
            
            if branded_product:
                # Found branded product in DB - use exact values
                result["calories"] = branded_product["calories"]
                result["proteins"] = branded_product["proteins"]
                result["fats"] = branded_product["fats"]
                result["carbs"] = branded_product["carbs"]
                result["estimated_weight_grams"] = branded_product["weight_grams"]
                result["food_name"] = branded_product["name"]
                result["from_database"] = True
                result["confidence"] = "High"
                print(f"TEXT-ONLY: Branded product found in DB: '{description}' -> {branded_product['name']} ({branded_product['calories']} kcal)")
            else:
                # Not a branded product or not in DB - trust AI
                print(f"TEXT-ONLY: No branded match for '{description}', trusting AI: {result.get('calories')} kcal")
                result["from_database"] = False
        elif not is_package:
            # PHOTO without package label - AI estimated from visual, trust it
            print(f"No package label visible for '{food_name}', trusting AI estimation: {result.get('calories')} kcal")
            result["from_database"] = False
        elif is_package and not description:
            # PHOTO with package label visible (no user hint) - DB can help
            db_product = lookup_product(food_name)
            
            if db_product:
                # Override AI values with accurate DB values
                db_weight = db_product["weight_grams"] or 100
                ai_weight = result.get("estimated_weight_grams", db_weight)
                
                # Scale factor for portion size
                scale = ai_weight / db_weight if db_weight > 0 else 1.0
                
                result["calories"] = int(db_product["calories"] * scale)
                result["proteins"] = int(db_product["proteins"] * scale)
                result["fats"] = int(db_product["fats"] * scale)
                result["carbs"] = int(db_product["carbs"] * scale)
                result["estimated_weight_grams"] = ai_weight
                result["from_database"] = True
                result["db_base_weight"] = db_weight
                result["scale_factor"] = round(scale, 2)
                result["confidence"] = "High"
                print(f"PHOTO: Packaged product found in DB: {food_name} -> {db_product['name']} (scaled {scale:.2f}x for {ai_weight}g)")
            else:
                # Package visible but not in our DB - trust AI's label reading
                print(f"PHOTO: Package visible but '{food_name}' not in DB, trusting AI: {result.get('calories')} kcal")
                result["from_database"] = False
        else:
            # PHOTO + user hint - trust AI which used the hint
            print(f"PHOTO + hint: User said '{description}', trusting AI for '{food_name}': {result.get('calories')} kcal")
            result["from_database"] = False
        
        return result
    except Exception as e:
        print(f"Analysis Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/meals/add")
async def add_meal(meal: MealEntry, x_telegram_data: str = Header(None)):
    # Optional Security Check
    if x_telegram_data and not validate_telegram_data(x_telegram_data):
         raise HTTPException(status_code=401, detail="Invalid Telegram Data")

    try:
        conn = get_db_connection()
        c = conn.cursor()
        
        # Determine if user edited AI values
        was_edited = False
        if meal.ai_calories is not None:
            was_edited = (
                meal.calories != meal.ai_calories or
                meal.proteins != meal.ai_proteins or
                meal.fats != meal.ai_fats or
                meal.carbs != meal.ai_carbs
            )
        
        if USING_SQLITE:
            query = """
                INSERT INTO meals 
                (user_id, name, calories, proteins, fats, carbs, weight_grams, meal_date, meal_type, analysis_text,
                 ai_calories, ai_proteins, ai_fats, ai_carbs, was_edited)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """
            c.execute(query, (
                meal.user_id, meal.name, meal.calories, meal.proteins, meal.fats, meal.carbs, 
                meal.weight_grams, meal.date, meal.type, meal.analysis,
                meal.ai_calories, meal.ai_proteins, meal.ai_fats, meal.ai_carbs, was_edited
            ))
            new_id = c.lastrowid
        else:
            query = """
                INSERT INTO meals 
                (user_id, name, calories, proteins, fats, carbs, weight_grams, meal_date, meal_type, analysis_text,
                 ai_calories, ai_proteins, ai_fats, ai_carbs, was_edited)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING id
            """
            c.execute(query, (
                meal.user_id, meal.name, meal.calories, meal.proteins, meal.fats, meal.carbs, 
                meal.weight_grams, meal.date, meal.type, meal.analysis,
                meal.ai_calories, meal.ai_proteins, meal.ai_fats, meal.ai_carbs, was_edited
            ))
            new_id = c.fetchone()[0]
            
        conn.commit()
        conn.close()
        
        # Update user streak
        try:
            meal_datetime = datetime.fromisoformat(meal.date.replace('Z', '+00:00')) if meal.date else datetime.now()
            streak_info = update_user_streak(meal.user_id, meal_datetime)
        except Exception as e:
            print(f"Streak update failed: {e}")
            streak_info = {}
        
        return {"status": "success", "id": new_id, "was_edited": was_edited, "streak": streak_info}
    except Exception as e:
        print(f"DB Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/meals/{meal_id}")
async def delete_meal(meal_id: int, user_id: str, x_telegram_data: str = Header(None)):
    """Delete a meal by ID (only if it belongs to the user)"""
    if x_telegram_data and not validate_telegram_data(x_telegram_data):
        raise HTTPException(status_code=401, detail="Invalid Telegram Data")
    
    try:
        conn = get_db_connection()
        c = conn.cursor()
        
        # Verify ownership and delete
        if USING_SQLITE:
            run_sql(c, "DELETE FROM meals WHERE id = ? AND user_id = ?", (meal_id, user_id))
        else:
            run_sql(c, "DELETE FROM meals WHERE id = %s AND user_id = %s", (meal_id, user_id))
        
        affected = c.rowcount
        conn.commit()
        conn.close()
        
        if affected == 0:
            raise HTTPException(status_code=404, detail="Meal not found or access denied")
        
        return {"status": "success", "deleted_id": meal_id}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Delete Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


class MealUpdate(BaseModel):
    name: Optional[str] = None
    calories: Optional[int] = None
    proteins: Optional[int] = None
    fats: Optional[int] = None
    carbs: Optional[int] = None
    weight_grams: Optional[int] = None
    type: Optional[str] = None


@app.put("/meals/{meal_id}")
async def update_meal(meal_id: int, user_id: str, updates: MealUpdate, x_telegram_data: str = Header(None)):
    """Update a meal by ID (only if it belongs to the user)"""
    if x_telegram_data and not validate_telegram_data(x_telegram_data):
        raise HTTPException(status_code=401, detail="Invalid Telegram Data")
    
    try:
        conn = get_db_connection()
        c = conn.cursor()
        
        # Build dynamic update query
        update_fields = []
        values = []
        
        if updates.name is not None:
            update_fields.append("name = %s")
            values.append(updates.name)
        if updates.calories is not None:
            update_fields.append("calories = %s")
            values.append(updates.calories)
        if updates.proteins is not None:
            update_fields.append("proteins = %s")
            values.append(updates.proteins)
        if updates.fats is not None:
            update_fields.append("fats = %s")
            values.append(updates.fats)
        if updates.carbs is not None:
            update_fields.append("carbs = %s")
            values.append(updates.carbs)
        if updates.weight_grams is not None:
            update_fields.append("weight_grams = %s")
            values.append(updates.weight_grams)
        if updates.type is not None:
            update_fields.append("meal_type = %s")
            values.append(updates.type)
        
        if not update_fields:
            raise HTTPException(status_code=400, detail="No fields to update")
        
        values.extend([meal_id, user_id])
        query = f"UPDATE meals SET {', '.join(update_fields)} WHERE id = %s AND user_id = %s"
        
        run_sql(c, query, tuple(values))
        affected = c.rowcount
        conn.commit()
        conn.close()
        
        if affected == 0:
            raise HTTPException(status_code=404, detail="Meal not found or access denied")
        
        return {"status": "success", "updated_id": meal_id}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Update Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/meals/{user_id}")
async def get_meals(user_id: str, limit: int = 50, offset: int = 0, x_telegram_data: str = Header(None)):
    try:
        conn = get_db_connection()
        c = conn.cursor()
        run_sql(c, """
            SELECT id, name, calories, proteins, fats, carbs, weight_grams, meal_date, meal_type, analysis_text 
            FROM meals 
            WHERE user_id = %s 
            ORDER BY meal_date DESC 
            LIMIT %s OFFSET %s
        """, (user_id, limit, offset))
        rows = c.fetchall()
        
        history = []
        for row in rows:
            history.append({
                "id": row[0],
                "name": row[1],
                "calories": row[2],
                "proteins": row[3],
                "fats": row[4],
                "carbs": row[5],
                "weight_grams": row[6],
                "date": row[7].isoformat() if hasattr(row[7], 'isoformat') else row[7],
                "type": row[8],
                "analysis": row[9]
            })
            
        return history
    except Exception as e:
        print(f"DB Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()

@app.get("/weight-history/{user_id}")
async def get_weight_history(user_id: str, limit: int = 30, x_telegram_data: str = Header(None)):
    try:
        conn = get_db_connection()
        c = conn.cursor()
        run_sql(c, """
            SELECT weight, date FROM weight_history 
            WHERE user_id = %s 
            ORDER BY date DESC 
            LIMIT %s
        """, (user_id, limit))
        rows = c.fetchall()
        
        history = []
        for row in rows:
            history.append({
                "weight": row[0],
                "date": row[1].isoformat() if hasattr(row[1], 'isoformat') else row[1]
            })
        return history
    except Exception as e:
        print(f"DB Error: {e}")
        return []
    finally:
        conn.close()

@app.post("/user/weigh-in")
async def weigh_in(data: WeighInRequest, x_telegram_data: str = Header(None)):
    # Security Check
    if x_telegram_data and not validate_telegram_data(x_telegram_data):
         raise HTTPException(status_code=401, detail="Invalid Telegram Data")
    
    conn = get_db_connection()
    c = conn.cursor()
    
    try:
        # Get current profile
        run_sql(c, "SELECT profile_data FROM users WHERE user_id=%s", (data.user_id,))
        row = c.fetchone()
        if not row:
             raise HTTPException(status_code=404, detail="User not found")
        
        profile_dict = json.loads(row[0])
        old_weight = profile_dict.get('weight', 0)
        old_target = profile_dict.get('calorie_target', 0)
        
        # Update Weight
        new_weight = float(data.weight)
        now_iso = datetime.now().isoformat()
        
        profile_dict['weight'] = new_weight
        profile_dict['last_weigh_in_date'] = now_iso
        
        # Save to DB
        if USING_SQLITE:
             run_sql(c, """
                UPDATE users 
                SET profile_data = ?, last_weigh_in_date = ?
                WHERE user_id = ?
            """, (json.dumps(profile_dict), now_iso, data.user_id))
        else:
             run_sql(c, """
                UPDATE users 
                SET profile_data = %s, last_weigh_in_date = %s
                WHERE user_id = %s
            """, (json.dumps(profile_dict), now_iso, data.user_id))
        
        # Save to History
        if USING_SQLITE:
             run_sql(c, """
                INSERT INTO weight_history (user_id, weight, date)
                VALUES (?, ?, ?)
            """, (data.user_id, new_weight, now_iso))
        else:
             run_sql(c, """
                INSERT INTO weight_history (user_id, weight, date)
                VALUES (%s, %s, %s)
            """, (data.user_id, new_weight, now_iso))
        
        conn.commit()
        
        return {
            "status": "success",
            "new_weight": data.weight,
            "profile": profile_dict  # Return updated profile so frontend can sync
        }
        
    except Exception as e:
        conn.rollback()
        print(f"Weigh-in Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()

# --- AI Feedback Table ---
# Migration: Create ai_feedback table
def init_ai_feedback_table():
    try:
        conn = get_db_connection()
        c = conn.cursor()
        
        if USING_SQLITE:
            c.execute('''
                CREATE TABLE IF NOT EXISTS ai_feedback (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id TEXT NOT NULL,
                    food_name TEXT,
                    ai_calories INTEGER,
                    ai_proteins INTEGER,
                    ai_fats INTEGER,
                    ai_carbs INTEGER,
                    feedback_type TEXT,
                    feedback_text TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
        else:
            c.execute('''
                CREATE TABLE IF NOT EXISTS ai_feedback (
                    id SERIAL PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    food_name TEXT,
                    ai_calories INTEGER,
                    ai_proteins INTEGER,
                    ai_fats INTEGER,
                    ai_carbs INTEGER,
                    feedback_type TEXT,
                    feedback_text TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
        
        conn.commit()
        conn.close()
        print("✅ ai_feedback table ready")
    except Exception as e:
        print(f"ai_feedback table init error: {e}")

# Initialize on startup
init_ai_feedback_table()


class AIFeedbackRequest(BaseModel):
    user_id: str
    food_name: str
    ai_calories: int
    ai_proteins: int = 0
    ai_fats: int = 0
    ai_carbs: int = 0
    feedback_type: str = "inaccurate"  # inaccurate, wrong_food, other
    feedback_text: Optional[str] = None


@app.post("/ai-feedback")
async def submit_ai_feedback(feedback: AIFeedbackRequest, x_telegram_data: str = Header(None)):
    """Submit feedback about AI accuracy for a specific food analysis"""
    if x_telegram_data and not validate_telegram_data(x_telegram_data):
        raise HTTPException(status_code=401, detail="Invalid Telegram Data")
    
    try:
        conn = get_db_connection()
        c = conn.cursor()
        
        if USING_SQLITE:
            run_sql(c, """
                INSERT INTO ai_feedback (user_id, food_name, ai_calories, ai_proteins, ai_fats, ai_carbs, feedback_type, feedback_text)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (feedback.user_id, feedback.food_name, feedback.ai_calories, feedback.ai_proteins, 
                  feedback.ai_fats, feedback.ai_carbs, feedback.feedback_type, feedback.feedback_text))
        else:
            run_sql(c, """
                INSERT INTO ai_feedback (user_id, food_name, ai_calories, ai_proteins, ai_fats, ai_carbs, feedback_type, feedback_text)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """, (feedback.user_id, feedback.food_name, feedback.ai_calories, feedback.ai_proteins, 
                  feedback.ai_fats, feedback.ai_carbs, feedback.feedback_type, feedback.feedback_text))
        
        conn.commit()
        conn.close()
        return {"status": "success", "message": "Спасибо за обратную связь!"}
    except Exception as e:
        print(f"AI Feedback Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# --- Streak Logic ---

def update_user_streak(user_id: str, meal_date: datetime) -> dict:
    """
    Update user's streak based on meal logging.
    Returns updated streak info.
    """
    try:
        conn = get_db_connection()
        c = conn.cursor()
        
        # Get current streak data
        run_sql(c, "SELECT current_streak, longest_streak, last_meal_date FROM users WHERE user_id = %s", (user_id,))
        row = c.fetchone()
        
        if not row:
            return {"current_streak": 0, "longest_streak": 0}
        
        current_streak = row[0] or 0
        longest_streak = row[1] or 0
        last_meal_date = row[2]
        
        # Parse last_meal_date
        if isinstance(last_meal_date, str):
            try:
                last_meal_date = datetime.strptime(last_meal_date.split('T')[0], '%Y-%m-%d').date()
            except:
                last_meal_date = None
        elif hasattr(last_meal_date, 'date'):
            last_meal_date = last_meal_date.date()
        
        today = meal_date.date() if hasattr(meal_date, 'date') else datetime.now().date()
        
        if last_meal_date is None:
            # First meal ever
            new_streak = 1
        elif last_meal_date == today:
            # Already logged today, no change
            new_streak = current_streak
        elif last_meal_date == today - timedelta(days=1):
            # Consecutive day - increment streak!
            new_streak = current_streak + 1
        else:
            # Streak broken - reset to 1
            new_streak = 1
        
        # Update longest streak if needed
        new_longest = max(longest_streak, new_streak)
        
        # Save to DB
        run_sql(c, """
            UPDATE users 
            SET current_streak = %s, longest_streak = %s, last_meal_date = %s 
            WHERE user_id = %s
        """, (new_streak, new_longest, today.isoformat(), user_id))
        
        conn.commit()
        conn.close()
        
        return {
            "current_streak": new_streak,
            "longest_streak": new_longest,
            "streak_updated": new_streak != current_streak
        }
    except Exception as e:
        print(f"Streak update error: {e}")
        return {"current_streak": 0, "longest_streak": 0, "error": str(e)}


@app.get("/user/{user_id}/streak")
async def get_user_streak(user_id: str, x_telegram_data: str = Header(None)):
    """Get user's current streak and streak history"""
    try:
        conn = get_db_connection()
        c = conn.cursor()
        
        # Get streak data
        run_sql(c, "SELECT current_streak, longest_streak, last_meal_date FROM users WHERE user_id = %s", (user_id,))
        row = c.fetchone()
        
        if not row:
            return {"current_streak": 0, "longest_streak": 0, "last_meal_date": None}
        
        current_streak = row[0] or 0
        longest_streak = row[1] or 0
        last_meal_date = row[2]
        
        # Check if streak is still valid (last meal was today or yesterday)
        if last_meal_date:
            if isinstance(last_meal_date, str):
                try:
                    last_meal_date_obj = datetime.strptime(last_meal_date.split('T')[0], '%Y-%m-%d').date()
                except:
                    last_meal_date_obj = None
            elif hasattr(last_meal_date, 'date'):
                last_meal_date_obj = last_meal_date.date()
            else:
                last_meal_date_obj = last_meal_date
            
            today = datetime.now().date()
            if last_meal_date_obj and last_meal_date_obj < today - timedelta(days=1):
                # Streak is broken but not yet updated
                current_streak = 0
        
        # Motivational message based on streak
        message = None
        if current_streak >= 30:
            message = "🏆 Легенда! Месяц подряд!"
        elif current_streak >= 14:
            message = "💪 Две недели! Ты машина!"
        elif current_streak >= 7:
            message = "🔥 Неделя! Отличный результат!"
        elif current_streak >= 3:
            message = "⚡ 3 дня подряд! Так держать!"
        elif current_streak == 1:
            message = "🌱 Начало положено!"
        
        conn.close()
        
        return {
            "current_streak": current_streak,
            "longest_streak": longest_streak,
            "last_meal_date": str(last_meal_date) if last_meal_date else None,
            "message": message
        }
    except Exception as e:
        print(f"Streak fetch error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/stats/ai-accuracy")
async def get_ai_accuracy_stats(x_telegram_data: str = Header(None)):
    """
    Get AI accuracy statistics based on user edits.
    Returns: total meals, edited meals, accuracy rate, common corrections.
    """
    try:
        conn = get_db_connection()
        c = conn.cursor()
        
        # Total meals with AI data
        run_sql(c, "SELECT COUNT(*) FROM meals WHERE ai_calories IS NOT NULL")
        total_with_ai = c.fetchone()[0] or 0
        
        # Edited meals (user changed AI values)
        run_sql(c, "SELECT COUNT(*) FROM meals WHERE was_edited = TRUE")
        edited_count = c.fetchone()[0] or 0
        
        # Unedited meals (AI was accurate)
        unedited_count = total_with_ai - edited_count
        
        # Accuracy rate
        accuracy_rate = (unedited_count / total_with_ai * 100) if total_with_ai > 0 else 0
        
        # Average calorie difference when edited
        run_sql(c, """
            SELECT AVG(ABS(calories - ai_calories)) 
            FROM meals 
            WHERE was_edited = TRUE AND ai_calories IS NOT NULL
        """)
        avg_cal_diff = c.fetchone()[0] or 0
        
        # Feedback count
        run_sql(c, "SELECT COUNT(*) FROM ai_feedback")
        feedback_count = c.fetchone()[0] or 0
        
        # Most common feedback foods
        run_sql(c, """
            SELECT food_name, COUNT(*) as cnt 
            FROM ai_feedback 
            GROUP BY food_name 
            ORDER BY cnt DESC 
            LIMIT 5
        """)
        common_feedback_foods = [{"food": row[0], "count": row[1]} for row in c.fetchall()]
        
        conn.close()
        
        return {
            "total_meals_analyzed": total_with_ai,
            "meals_edited_by_user": edited_count,
            "meals_accepted_as_is": unedited_count,
            "accuracy_rate_percent": round(accuracy_rate, 1),
            "avg_calorie_correction": round(avg_cal_diff, 0),
            "total_feedback_reports": feedback_count,
            "common_feedback_foods": common_feedback_foods
        }
    except Exception as e:
        print(f"Stats Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/set-webhook")
async def set_webhook(url: str):
    if not BOT_TOKEN:
        raise HTTPException(status_code=500, detail="BOT_TOKEN not set")
    import requests
    api_url = f"https://api.telegram.org/bot{BOT_TOKEN}/setWebhook?url={url}"
    try:
        resp = requests.get(api_url)
        return resp.json()
    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
