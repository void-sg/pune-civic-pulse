from typing import Optional
from uuid import UUID
from datetime import datetime
from pydantic import BaseModel, EmailStr
from app.models.user import UserRole

class UserBase(BaseModel):
    full_name: str
    email: EmailStr
    phone_number: Optional[str] = None
    role: UserRole = UserRole.CITIZEN
    current_ward_id: Optional[UUID] = None
    department_id: Optional[UUID] = None

class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    phone_number: Optional[str] = None
    password: str
    role: Optional[UserRole] = UserRole.CITIZEN
    current_ward_id: Optional[UUID] = None
    department_id: Optional[UUID] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class GoogleAuthLogin(BaseModel):
    id_token: str
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None

class UserOut(BaseModel):
    user_id: UUID
    full_name: str
    email: EmailStr
    phone_number: Optional[str] = None
    role: UserRole
    national_id_verified: bool
    current_ward_id: Optional[UUID] = None
    department_id: Optional[UUID] = None
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

class InviteCreate(BaseModel):
    email: EmailStr
    full_name: str
    role: UserRole
    department_id: Optional[UUID] = None
    current_ward_id: Optional[UUID] = None
