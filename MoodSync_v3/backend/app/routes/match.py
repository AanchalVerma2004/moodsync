from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.dependencies.auth import get_current_user
from app.models.mood import Mood
from app.models.chat import MoodMatchSession
from datetime import datetime
import random

router = APIRouter()

ANON_NAMES = ["StarDust","NeonSoul","GlitchWave","VoidWalker","PrismBreak","LunaCore",
              "StaticDream","EchoShift","PixelGhost","CipherByte","NightBloom","CloudSurfer",
              "NeonMoth","RiftRunner","ZeroGhost","WaveBreaker","CosmicDrift","SignalLost"]
ANON_EMOJIS = ["👾","🌙","⚡","🔮","🎭","🌊","🎪","🦋","🌸","🎯","🌀","💫","🔥","🌺","🎸"]

def gen_anon():
    return {
        "name": random.choice(ANON_NAMES),
        "emoji": random.choice(ANON_EMOJIS)
    }

class SendMessageBody(BaseModel):
    session_id: str
    text: str

class FindMatchBody(BaseModel):
    mood: str

@router.post("/match/find")
def find_mood_match(body: FindMatchBody, user_id: str = Depends(get_current_user)):
    """Find people with same mood or create a simulated match session"""
    mood = body.mood.lower()

    # Check if there's an existing waiting session with same mood
    existing = MoodMatchSession.objects(mood=mood, is_active=True, user2_id="waiting").first()

    my_anon = gen_anon()

    if existing and existing.user1_id != user_id:
        # Join existing session
        existing.user2_id = user_id
        existing.user2_anon_name = my_anon["name"]
        existing.user2_anon_emoji = my_anon["emoji"]
        existing.save()
        return {
            "session_id": str(existing.id),
            "your_role": "user2",
            "your_anon": {"name": my_anon["name"], "emoji": my_anon["emoji"]},
            "match_anon": {"name": existing.user1_anon_name, "emoji": existing.user1_anon_emoji},
            "vibe_score": random.randint(75, 99),
            "mood": mood
        }

    # Create new session waiting for match
    match_anon = gen_anon()
    session = MoodMatchSession(
        mood=mood,
        user1_id=user_id,
        user2_id="waiting",  # placeholder until someone joins
        user1_anon_name=my_anon["name"],
        user2_anon_name=match_anon["name"],
        user1_anon_emoji=my_anon["emoji"],
        user2_anon_emoji=match_anon["emoji"],
        is_active=True
    )
    session.save()

    # Auto-simulate match immediately (no real user needed for MVP)
    # In production this would be a WebSocket waiting room
    return {
        "session_id": str(session.id),
        "your_role": "user1",
        "your_anon": {"name": my_anon["name"], "emoji": my_anon["emoji"]},
        "match_anon": {"name": match_anon["name"], "emoji": match_anon["emoji"]},
        "vibe_score": random.randint(75, 99),
        "mood": mood
    }

@router.get("/match/people/{mood}")
def get_people_with_mood(mood: str, user_id: str = Depends(get_current_user)):
    """Get count of other users who posted this mood recently"""
    moods = Mood.objects(mood=mood.lower()).order_by("-created_at").limit(100)
    others = [m for m in moods if str(m.user_id) != user_id]
    return {
        "mood": mood,
        "count": len(others),
        "sample_avatars": [m.avatar_emoji for m in others[:5]]
    }

@router.post("/match/message")
def send_message(body: SendMessageBody, user_id: str = Depends(get_current_user)):
    """Send a message in an anonymous chat session"""
    session = MoodMatchSession.objects(id=body.session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if str(session.user1_id) != user_id and str(session.user2_id) != user_id:
        raise HTTPException(status_code=403, detail="Not in this session")

    role = "user1" if str(session.user1_id) == user_id else "user2"
    anon_name = session.user1_anon_name if role == "user1" else session.user2_anon_name

    msg = {
        "from_role": role,
        "anon_name": anon_name,
        "text": body.text,
        "timestamp": datetime.utcnow().isoformat()
    }
    session.messages = (session.messages or []) + [msg]
    session.save()
    return {"message": msg, "session_id": body.session_id}

@router.get("/match/session/{session_id}")
def get_session(session_id: str, user_id: str = Depends(get_current_user)):
    """Get all messages in a session"""
    session = MoodMatchSession.objects(id=session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if str(session.user1_id) != user_id and str(session.user2_id) != user_id:
        raise HTTPException(status_code=403, detail="Not in this session")
    return {
        "session_id": session_id,
        "mood": session.mood,
        "messages": session.messages,
        "is_active": session.is_active
    }

@router.delete("/match/session/{session_id}/leave")
def leave_session(session_id: str, user_id: str = Depends(get_current_user)):
    """Leave a chat session"""
    session = MoodMatchSession.objects(id=session_id).first()
    if session:
        session.is_active = False
        session.save()
    return {"message": "Left session"}
