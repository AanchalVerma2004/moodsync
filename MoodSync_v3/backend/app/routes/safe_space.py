from datetime import datetime
import random

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.dependencies.auth import get_current_user
from app.models.problem import ProblemPost

router = APIRouter()

ANON_NAMES = [
    "QuietNova", "MoonSignal", "SoftStatic", "BlueOrbit", "HiddenSpark",
    "CloudEcho", "CalmPixel", "NightMuse", "KindCircuit", "LittleComet",
]
ANON_EMOJIS = ["🌙", "✨", "🫧", "🪐", "🌊", "☁️", "💫", "🌿", "🦋", "⭐"]

MOOD_REFLECTIONS = {
    "sad": "This sounds heavy, and it makes sense that you would want a soft place to put it down. Try one tiny next step: drink water, message one safe person, or write the hardest sentence one more time.",
    "anxious": "Your mind may be trying to protect you by scanning every risk at once. Try grounding first: name five things you can see, then choose only the next ten-minute task.",
    "lonely": "Loneliness can make the world feel far away, but sharing this here is already a reach toward connection. Keep it small: one honest sentence is enough.",
    "angry": "Anger usually means a boundary or value got touched. Before acting, give the feeling a safe exit: type it, breathe, then decide what you actually need.",
    "stressed": "This is a lot for one nervous system. Split the problem into what is urgent, what is important, and what can wait until tomorrow.",
    "tired": "Your body may be asking for less pressure, not more criticism. A short reset counts: water, food, fresh air, or ten minutes away from the screen.",
}

MINI_GAMES = [
    {
        "id": "breath-loop",
        "title": "60s Breath Loop",
        "mood": "anxious",
        "description": "Four slow rounds: breathe in, hold, breathe out, pause.",
        "steps": ["Inhale for 4", "Hold for 2", "Exhale for 6", "Pause for 2"],
    },
    {
        "id": "truth-or-kind",
        "title": "Truth or Kind",
        "mood": "lonely",
        "description": "A tiny conversation game for anonymous matches.",
        "steps": ["One honest thing today", "One kind thing to tell yourself", "One song for this mood"],
    },
    {
        "id": "emoji-story",
        "title": "Emoji Story",
        "mood": "teen",
        "description": "Build a three-emoji story and let the other person decode it.",
        "steps": ["Pick 3 emojis", "They guess the story", "Reveal the real version"],
    },
    {
        "id": "focus-sprint",
        "title": "Focus Sprint",
        "mood": "stressed",
        "description": "Pick one task and race the timer for five clean minutes.",
        "steps": ["Name one task", "Set 5 minutes", "Report one tiny win"],
    },
]


class ProblemCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=80)
    text: str = Field(..., min_length=10, max_length=900)
    mood: str = Field(default="mixed", max_length=30)


class ReplyCreate(BaseModel):
    text: str = Field(..., min_length=2, max_length=280)


def anon_identity():
    return {"name": random.choice(ANON_NAMES), "emoji": random.choice(ANON_EMOJIS)}


def reflection_for(mood, text):
    normalized = (mood or "mixed").lower().strip()
    if normalized in MOOD_REFLECTIONS:
        return MOOD_REFLECTIONS[normalized]
    if len(text) > 420:
        return "You shared a lot, which usually means this has been sitting inside for a while. Start by choosing the part that needs care first, not the whole problem at once."
    return "Thank you for trusting this space with something real. Keep the next step gentle, specific, and safe."


def post_to_dict(post, current_user_id=None):
    return {
        "id": str(post.id),
        "anon_name": post.anon_name,
        "anon_emoji": post.anon_emoji,
        "mood": post.mood,
        "title": post.title,
        "text": post.text,
        "ai_reflection": post.ai_reflection,
        "support_count": post.support_count or 0,
        "supported": current_user_id in (post.supported_by or []) if current_user_id else False,
        "reply_count": len(post.replies or []),
        "replies": post.replies or [],
        "created_at": post.created_at.isoformat() if post.created_at else "",
        "mine": str(post.user_id) == current_user_id if current_user_id else False,
    }


@router.get("/safe-space/toolkit")
def safe_space_toolkit(user_id: str = Depends(get_current_user)):
    return {
        "privacy_rules": [
            "Real names, phone numbers, school names, and exact locations stay out of posts.",
            "Anonymous aliases are generated for each post.",
            "You can leave chats anytime. Support replies should be kind and non-judgmental.",
        ],
        "mini_games": MINI_GAMES,
        "ai_prompts": [
            "What is the smallest honest version of what I feel?",
            "What do I need: advice, comfort, distraction, or courage?",
            "What would I tell a friend if they wrote this?",
        ],
    }


@router.post("/safe-space/problems")
def create_problem(body: ProblemCreate, user_id: str = Depends(get_current_user)):
    identity = anon_identity()
    post = ProblemPost(
        user_id=user_id,
        anon_name=identity["name"],
        anon_emoji=identity["emoji"],
        mood=body.mood.lower().strip() or "mixed",
        title=body.title.strip(),
        text=body.text.strip(),
        ai_reflection=reflection_for(body.mood, body.text),
    )
    post.save()
    return {"message": "Shared anonymously", "problem": post_to_dict(post, user_id)}


@router.get("/safe-space/problems")
def list_problems(user_id: str = Depends(get_current_user)):
    posts = ProblemPost.objects().order_by("-created_at").limit(40)
    return [post_to_dict(post, user_id) for post in posts]


@router.post("/safe-space/problems/{problem_id}/support")
def support_problem(problem_id: str, user_id: str = Depends(get_current_user)):
    post = ProblemPost.objects(id=problem_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Problem post not found")

    supported_by = post.supported_by or []
    if user_id in supported_by:
        post.supported_by = [item for item in supported_by if item != user_id]
        post.support_count = max(0, (post.support_count or 1) - 1)
    else:
        post.supported_by = supported_by + [user_id]
        post.support_count = (post.support_count or 0) + 1
    post.save()
    return {"supported": user_id in (post.supported_by or []), "support_count": post.support_count}


@router.post("/safe-space/problems/{problem_id}/reply")
def reply_to_problem(problem_id: str, body: ReplyCreate, user_id: str = Depends(get_current_user)):
    post = ProblemPost.objects(id=problem_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Problem post not found")

    identity = anon_identity()
    reply = {
        "anon_name": identity["name"],
        "anon_emoji": identity["emoji"],
        "text": body.text.strip(),
        "created_at": datetime.utcnow().isoformat(),
    }
    post.replies = (post.replies or []) + [reply]
    post.save()
    return {"message": "Reply added", "reply": reply}


@router.delete("/safe-space/problems/{problem_id}")
def delete_problem(problem_id: str, user_id: str = Depends(get_current_user)):
    post = ProblemPost.objects(id=problem_id, user_id=user_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Problem post not found or unauthorized")
    post.delete()
    return {"message": "Deleted"}
