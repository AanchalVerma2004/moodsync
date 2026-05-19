from fastapi import APIRouter, HTTPException, Depends
from app.schemas.user import UserCreate, UserLogin, UserResponse, UserUpdate
from app.services.user_service import create_user, verify_password, get_user_profile
from app.models.users import User
from app.utils.auth import create_token
from app.dependencies.auth import get_current_user

router = APIRouter()

@router.post("/signup", response_model=UserResponse)
def signup(user: UserCreate):
    if User.objects(email=user.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    if User.objects(username=user.username).first():
        raise HTTPException(status_code=400, detail="Username taken")
    return create_user(user.dict())

@router.post("/login")
def login(user: UserLogin):
    db_user = User.objects(email=user.email).first()
    if not db_user or not verify_password(user.password, db_user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token({"user_id": str(db_user.id)})
    return {
        "access_token": token,
        "user": {
            "id": str(db_user.id),
            "username": db_user.username,
            "email": db_user.email,
            "avatar_emoji": db_user.avatar_emoji,
            "bio": db_user.bio or "",
        }
    }

@router.get("/me")
def get_me(user_id: str = Depends(get_current_user)):
    user = get_user_profile(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@router.put("/me")
def update_me(data: UserUpdate, user_id: str = Depends(get_current_user)):
    user = User.objects(id=user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if data.bio is not None:
        user.bio = data.bio
    if data.avatar_emoji is not None:
        user.avatar_emoji = data.avatar_emoji
    user.save()
    return {"message": "Profile updated", "avatar_emoji": user.avatar_emoji, "bio": user.bio}

@router.get("/user/{username}")
def get_user_by_username(username: str):
    user = User.objects(username=username).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "id": str(user.id),
        "username": user.username,
        "avatar_emoji": user.avatar_emoji,
        "bio": user.bio or "",
        "followers": len(user.followers or []),
        "following": len(user.following or []),
    }

@router.post("/follow/{target_user_id}")
def follow_user(target_user_id: str, user_id: str = Depends(get_current_user)):
    if target_user_id == user_id:
        raise HTTPException(status_code=400, detail="Cannot follow yourself")
    target = User.objects(id=target_user_id).first()
    me = User.objects(id=user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    if target_user_id not in (me.following or []):
        me.following = (me.following or []) + [target_user_id]
        target.followers = (target.followers or []) + [user_id]
        me.save(); target.save()
        return {"message": "Followed", "following": True}
    else:
        me.following = [x for x in (me.following or []) if x != target_user_id]
        target.followers = [x for x in (target.followers or []) if x != user_id]
        me.save(); target.save()
        return {"message": "Unfollowed", "following": False}
