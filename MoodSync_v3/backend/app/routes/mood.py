from fastapi import APIRouter, Depends, HTTPException
from app.schemas.mood import MoodCreate
from app.dependencies.auth import get_current_user
from app.models.mood import Mood
from app.models.users import User
from app.services.ai_services import get_ai_mood_suggestion
from datetime import datetime

router = APIRouter()

def mood_to_dict(m, current_user_id=None):
    return {
        "id": str(m.id),
        "user_id": str(m.user_id),
        "username": m.username,
        "avatar_emoji": m.avatar_emoji or "😊",
        "mood": m.mood,
        "mood_emoji": m.mood_emoji or "😊",
        "note": m.note or "",
        "ai_suggestion": m.ai_suggestion or "",
        "likes": m.likes or 0,
        "liked": current_user_id in (m.liked_by or []) if current_user_id else False,
        "liked_by": m.liked_by or [],
        "comments": m.comments or [],
        "created_at": m.created_at.isoformat() if m.created_at else "",
    }

@router.post("/mood")
def create_mood_route(mood: MoodCreate, user_id: str = Depends(get_current_user)):
    user = User.objects(id=user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    ai_msg = get_ai_mood_suggestion(mood.mood, user_id)
    new_mood = Mood(
        user_id=user_id,
        username=user.username,
        avatar_emoji=user.avatar_emoji,
        mood=mood.mood,
        mood_emoji=mood.mood_emoji,
        note=mood.note or "",
        ai_suggestion=ai_msg,
        created_at=datetime.utcnow()
    )
    new_mood.save()
    return {"message": "Mood posted!", "ai_suggestion": ai_msg, "mood": mood_to_dict(new_mood)}

@router.get("/feed")
def feed(user_id: str = Depends(get_current_user)):
    moods = Mood.objects().order_by("-created_at").limit(50)
    return [mood_to_dict(m, user_id) for m in moods]

@router.get("/my-moods")
def my_moods(user_id: str = Depends(get_current_user)):
    moods = Mood.objects(user_id=user_id).order_by("-created_at")
    return [mood_to_dict(m, user_id) for m in moods]

@router.post("/like/{mood_id}")
def like_mood(mood_id: str, user_id: str = Depends(get_current_user)):
    mood = Mood.objects(id=mood_id).first()
    if not mood:
        raise HTTPException(status_code=404, detail="Mood not found")
    liked_by = mood.liked_by or []
    if user_id in liked_by:
        mood.liked_by = [x for x in liked_by if x != user_id]
        mood.likes = max(0, (mood.likes or 1) - 1)
        mood.save()
        return {"liked": False, "likes": mood.likes}
    mood.liked_by = liked_by + [user_id]
    mood.likes = (mood.likes or 0) + 1
    mood.save()
    return {"liked": True, "likes": mood.likes}

@router.post("/comment/{mood_id}")
def add_comment(mood_id: str, text: str, user_id: str = Depends(get_current_user)):
    mood = Mood.objects(id=mood_id).first()
    if not mood:
        raise HTTPException(status_code=404, detail="Mood not found")
    user = User.objects(id=user_id).first()
    comment = {
        "user_id": user_id,
        "username": user.username if user else "User",
        "avatar_emoji": user.avatar_emoji if user else "😊",
        "text": text,
        "created_at": datetime.utcnow().isoformat()
    }
    mood.comments = (mood.comments or []) + [comment]
    mood.save()
    return {"message": "Comment added", "comment": comment}

@router.delete("/mood/{mood_id}")
def delete_mood(mood_id: str, user_id: str = Depends(get_current_user)):
    mood = Mood.objects(id=mood_id, user_id=user_id).first()
    if not mood:
        raise HTTPException(status_code=404, detail="Mood not found or unauthorized")
    mood.delete()
    return {"message": "Mood deleted"}

@router.post("/mood/ai-only")
def ai_suggestion_only(mood: MoodCreate, user_id: str = Depends(get_current_user)):
    suggestion = get_ai_mood_suggestion(mood.mood, user_id)
    return {"mood": mood.mood, "ai_suggestion": suggestion}
