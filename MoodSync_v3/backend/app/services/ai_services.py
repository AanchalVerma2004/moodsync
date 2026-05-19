import os
from openai import OpenAI
from app.models.mood import Mood
from app.models.users import User

def get_openai_client():
    api_key = os.getenv("OPENAI_API_KEY", "")
    if not api_key or api_key == "your_openai_api_key_here":
        return None
    return OpenAI(api_key=api_key)

FALLBACKS = {
    "sad": "Hey, things will get better 🤎 You're stronger than you think.",
    "happy": "Love that energy ✨ Keep spreading those good vibes!",
    "angry": "Take a deep breath… You've got this 💭 It'll pass.",
    "anxious": "One step at a time 🌿 You're doing better than you know.",
    "excited": "That excitement is contagious! 🔥 Go chase it!",
    "tired": "Rest is productive too 💤 Be kind to yourself.",
    "lonely": "You're not alone 💙 Reach out — people care about you.",
    "grateful": "Gratitude is a superpower 🌟 Keep that beautiful mindset.",
    "stressed": "Breathe. This moment will pass 🍃 You're capable.",
    "motivated": "That fire in you is real 🚀 Don't stop now!",
}

def get_user_mood_history(user_id):
    moods = Mood.objects(user_id=user_id).order_by("-id")[:5]
    return [m.mood for m in moods]

def get_ai_mood_suggestion(mood: str, user_id: str):
    try:
        client = get_openai_client()
        if client is None:
            return FALLBACKS.get(mood.lower().strip(), "Stay strong 💪 Everything will be okay.")

        user = User.objects(id=user_id).first()
        name = user.username if user else "Friend"
        history = get_user_mood_history(user_id)

        prompt = f"""
User name: {name}
Current mood: {mood}
Recent mood history: {history}

Write a warm, personalized supportive message for {name}.
Address them by name. Be empathetic and uplifting.
Keep it under 25 words. No hashtags, no emojis overload — just genuine care.
"""
        response = client.chat.completions.create(
            model="gpt-4.1-mini",
            messages=[
                {"role": "system", "content": "You are a compassionate, warm mental health companion. You give short, genuine, personalized messages."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=60
        )
        return response.choices[0].message.content.strip()

    except Exception as e:
        print("OpenAI error:", str(e))
        return FALLBACKS.get(mood.lower().strip(), "Stay strong 💪 Everything will be okay.")
