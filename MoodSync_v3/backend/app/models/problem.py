from datetime import datetime
from mongoengine import Document, StringField, IntField, ListField, DictField, DateTimeField


class ProblemPost(Document):
    user_id = StringField(required=True)
    anon_name = StringField(required=True)
    anon_emoji = StringField(default="🌙")
    mood = StringField(default="mixed")
    title = StringField(required=True, max_length=80)
    text = StringField(required=True, max_length=900)
    ai_reflection = StringField(default="")
    support_count = IntField(default=0)
    supported_by = ListField(StringField(), default=[])
    replies = ListField(DictField(), default=[])
    created_at = DateTimeField(default=datetime.utcnow)

    meta = {"collection": "problem_posts", "ordering": ["-created_at"]}
