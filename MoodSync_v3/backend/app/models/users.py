from mongoengine import Document, StringField, DateTimeField, ListField
from datetime import datetime

class User(Document):
    username = StringField(required=True, unique=True, max_length=50)
    email = StringField(required=True, unique=True)
    password = StringField(required=True)
    avatar_emoji = StringField(default="😊")
    bio = StringField(default="", max_length=160)
    followers = ListField(StringField(), default=[])
    following = ListField(StringField(), default=[])
    created_at = DateTimeField(default=datetime.utcnow)
    meta = {"collection": "users"}
