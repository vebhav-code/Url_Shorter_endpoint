import os
import secrets
import string
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.responses import RedirectResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from dotenv import load_dotenv

import models
import schemas
from database import engine, get_db

# Load environment variables
load_dotenv()
BASE_URL = os.getenv("BASE_URL", "http://localhost:8000")

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="URL Shortener API",
    description="A basic URL shortener built with FastAPI and PostgreSQL",
    version="1.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Path to frontend assets
frontend_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend"))
if os.path.exists(frontend_path):
    app.mount("/static", StaticFiles(directory=frontend_path), name="static")

@app.get("/", include_in_schema=False)
def serve_index():
    index_file = os.path.join(frontend_path, "index.html")
    if os.path.exists(index_file):
        return FileResponse(index_file)
    return {"message": "URL Shortener API is running. Access /docs for API documentation."}

@app.get("/health", status_code=status.HTTP_200_OK, tags=["Health"])
def health_check():
    """Health check endpoint to verify API server status."""
    return {
        "status": "healthy",
        "service": "URL Shortener API",
        "version": "1.0.0"
    }


def generate_short_code(length: int = 6) -> str:
    """Generates a random alphanumeric string for the short code."""
    chars = string.ascii_letters + string.digits
    return ''.join(secrets.choice(chars) for _ in range(length))

@app.post("/shorten", response_model=schemas.URLInfo, status_code=status.HTTP_201_CREATED)
def shorten_url(url_data: schemas.URLCreate, db: Session = Depends(get_db)):
    """
    Accepts a long URL and returns a shortened URL.
    """
    # Convert HttpUrl to string for database storage
    target_url = str(url_data.url)
    
    # Generate a unique short code
    short_code = generate_short_code()
    
    # Ensure the code is unique in the database
    while db.query(models.URL).filter(models.URL.short_code == short_code).first():
        short_code = generate_short_code()
        
    db_url = models.URL(original_url=target_url, short_code=short_code)
    db.add(db_url)
    db.commit()
    db.refresh(db_url)
    
    short_url = f"{BASE_URL}/{short_code}"
    
    return schemas.URLInfo(
        original_url=db_url.original_url,
        short_url=short_url
    )

@app.get("/{short_code}")
def redirect_to_url(short_code: str, db: Session = Depends(get_db)):
    """
    Redirects a shortened URL code to its original long URL.
    """
    db_url = db.query(models.URL).filter(models.URL.short_code == short_code).first()
    
    if db_url is None:
        raise HTTPException(status_code=404, detail="Short URL not found")
        
    return RedirectResponse(url=db_url.original_url, status_code=status.HTTP_307_TEMPORARY_REDIRECT)