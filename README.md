# 🍽️ YamYam — AI Calorie Tracker

Telegram Mini App that tracks calories from food photos using AI vision.

**Snap a photo → get calories, protein, fats, carbs.**

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Python FastAPI |
| AI | Claude 3.5 Sonnet (vision) |
| Database | PostgreSQL (SQLite for local dev) |
| Bot | aiogram 3 (Telegram Bot API) |
| Deploy | Render |

## Quick Start (Local Dev)

### 1. Clone & install

```bash
git clone https://github.com/DIESPECTR/yamyam-web.git
cd yamyam-web

# Backend
pip install -r requirements.txt

# Frontend
cd frontend
npm install
cd ..
```

### 2. Environment variables

```bash
cp .env.example .env
# Fill in your keys (see .env.example for details)
```

**Required env vars:**
- `ANTHROPIC_API_KEY` — for AI food analysis
- `DATABASE_URL` — PostgreSQL connection string (omit for local SQLite)
- `BOT_TOKEN` — Telegram Bot token

### 3. Run

```bash
# Backend (from root)
uvicorn main:app --reload --port 8000

# Frontend (from frontend/)
cd frontend
npm run dev
```

## Deploy on Render

1. Fork/clone this repo
2. Create a new **Web Service** on [Render](https://render.com)
3. Connect the repo
4. Render will auto-detect `render.yaml` and configure the service
5. Add environment variables in Render dashboard:
   - `ANTHROPIC_API_KEY`
   - `DATABASE_URL` (use Render PostgreSQL or external like Supabase)
   - `BOT_TOKEN`
6. For frontend: deploy `frontend/` as a **Static Site** with build command `npm run build` and publish dir `dist`

### Render Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | ✅ | Anthropic API key for Claude Vision |
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `BOT_TOKEN` | ✅ | Telegram Bot API token |
| `VITE_API_URL` | ⚠️ | Backend URL (set in frontend static site) |
| `VITE_POSTHOG_KEY` | ❌ | PostHog analytics (optional) |

## Project Structure

```
├── main.py                 # FastAPI backend + Telegram bot
├── claude_client.py        # Claude AI integration
├── models.py               # Pydantic models
├── requirements.txt        # Python dependencies
├── render.yaml             # Render deployment config
├── Procfile                # Process file
├── seed_products.py        # Product database seeds
├── seed_branded_products.py
├── seed_healthy.py
└── frontend/
    ├── src/
    │   ├── App.jsx         # Main app component
    │   ├── components/     # React components
    │   ├── utils/          # API, analytics, helpers
    │   └── hooks/          # Custom hooks
    ├── package.json
    └── vite.config.js
```

## Features

- 📸 AI food recognition from photos (Claude Vision)
- ✏️ Manual text input ("2 bananas and coffee")
- 📊 Calorie & macro tracking (protein, fats, carbs)
- 📅 Calendar with daily history
- ⚖️ Weekly weigh-in with target adjustment
- 🎯 Personalized calorie targets
- 🔥 Streak tracking
