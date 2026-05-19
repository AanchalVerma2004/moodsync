from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from app.db.database import init_db
from app.routes import user, mood
from app.routes import match, safe_space

app = FastAPI(title="MoodSync API", version="3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

init_db()

app.include_router(user.router, prefix="/api", tags=["Users"])
app.include_router(mood.router, prefix="/api", tags=["Moods"])
app.include_router(match.router, prefix="/api", tags=["MoodMatch"])
app.include_router(safe_space.router, prefix="/api", tags=["SafeSpace"])

@app.get("/")
def root():
    return {"message": "MoodSync API v3.0 running", "features": ["Mood Match", "Safe Space", "AI care notes"]}
