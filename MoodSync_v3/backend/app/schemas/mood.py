from pydantic import BaseModel
from typing import Optional

class MoodCreate(BaseModel):
    mood: str
    mood_emoji: Optional[str] = "😊"
    note: Optional[str] = ""
