from pydantic import BaseModel, EmailStr
from typing import Optional

class UserCreate(BaseModel):
    username: str
    email: str
    password: str
    avatar_emoji: Optional[str] = "😊"

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: str
    username: str
    email: str
    avatar_emoji: str
    bio: str
    followers: list
    following: list

class UserUpdate(BaseModel):
    bio: Optional[str] = None
    avatar_emoji: Optional[str] = None
