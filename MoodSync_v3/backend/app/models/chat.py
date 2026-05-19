from mongoengine import Document, StringField, ListField, DictField, DateTimeField, BooleanField
from datetime import datetime

class MoodMatchSession(Document):
    """Anonymous mood match chat session"""
    mood = StringField(required=True)
    user1_id = StringField(required=True)
    user2_id = StringField(required=True)
    user1_anon_name = StringField(required=True)
    user2_anon_name = StringField(required=True)
    user1_anon_emoji = StringField(default="👾")
    user2_anon_emoji = StringField(default="🌙")
    messages = ListField(DictField(), default=[])
    is_active = BooleanField(default=True)
    created_at = DateTimeField(default=datetime.utcnow)
    meta = {"collection": "mood_match_sessions", "ordering": ["-created_at"]}
