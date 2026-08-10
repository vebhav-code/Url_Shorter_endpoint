# TrimURL - FastAPI URL Shortener & Frontend UI

A modern, fast URL shortener web application with a FastAPI backend and a clean, responsive HTML/CSS/JS frontend.

## Project Structure

```text
Url_Shorter_api/
├── backend/
│   ├── database.py       # Database session & engine setup
│   ├── main.py           # FastAPI routes (/shorten, /{short_code}, health, static files)
│   ├── models.py         # SQLAlchemy URL model
│   ├── schemas.py        # Pydantic request/response schemas
│   ├── requirements.txt  # Python dependencies
│   └── .env              # Environment configuration
├── frontend/
│   ├── index.html        # Main HTML web page
│   ├── style.css         # Modern dark-mode styling & glassmorphism
│   └── script.js         # API integration, QR code generator & history management
└── README.md
```

## Features

- **FastAPI Backend**: High performance URL creation (`/shorten`) and fast temporary redirection (`/{short_code}`).
- **Database Persistence**: SQLAlchemy ORM support for PostgreSQL & SQLite storage.
- **CORS Enabled**: Cross-origin requests support for web client integration.
- **Modern UI**: Dark glassmorphic design system with Google Fonts, custom icons, and smooth micro-animations.
- **QR Code Generation**: Generate instant QR codes for shortened links.
- **Link History**: Automatic browser `localStorage` history with quick link copying and clearing.

## Local Setup & Running

### 1. Backend Setup

1. Open terminal and navigate to `backend`:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Configure `.env` (Optional: set PostgreSQL or SQLite database URL):
   ```env
   DATABASE_URL=postgresql://postgres:password@localhost:5432/shortener_db
   BASE_URL=http://localhost:8000
   ```

4. Start the backend server:
   ```bash
   uvicorn main:app --reload
   ```

### 2. Accessing the Web Application

- **Web App UI**: Open `http://localhost:8000/` in your browser (served directly by FastAPI).
- **Standalone Frontend**: Or open `frontend/index.html` directly in your browser.
- **Interactive API Docs**: `http://localhost:8000/docs`