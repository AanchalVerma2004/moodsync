from mongoengine import Document, StringField, IntField, ListField, DictField, DateTimeField
from datetime import datetime

class Mood(Document):
    user_id = StringField(required=True)
    username = StringField(required=True)
    avatar_emoji = StringField(default="😊")
    mood = StringField(required=True)
    mood_emoji = StringField(default="😊")
    note = StringField(default="", max_length=280)
    ai_suggestion = StringField(default="")
    likes = IntField(default=0)
    liked_by = ListField(StringField(), default=[])
    comments = ListField(DictField(), default=[])
    created_at = DateTimeField(default=datetime.utcnow)
    meta = {"collection": "moods", "ordering": ["-created_at"]}
