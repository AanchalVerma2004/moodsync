from app.models.users import User
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password):
    return pwd_context.hash(password)

def verify_password(plain, hashed):
    return pwd_context.verify(plain, str(hashed))

def create_user(data):
    data["password"] = hash_password(data["password"])
    user = User(**data)
    user.save()
    return {
        "id": str(user.id),
        "username": user.username,
        "email": user.email,
        "avatar_emoji": user.avatar_emoji,
        "bio": user.bio or "",
        "followers": user.followers or [],
        "following": user.following or [],
    }

def get_user_profile(user_id):
    user = User.objects(id=user_id).first()
    if not user:
        return None
    return {
        "id": str(user.id),
        "username": user.username,
        "email": user.email,
        "avatar_emoji": user.avatar_emoji,
        "bio": user.bio or "",
        "followers": user.followers or [],
        "following": user.following or [],
    }
