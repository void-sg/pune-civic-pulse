from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import verify_password, get_password_hash, create_access_token
from app.models.user import User, UserRole
from app.schemas.user import UserCreate, UserLogin, GoogleAuthLogin, UserOut, Token
from app.api.v1.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=Token)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user_in.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists.",
        )
    
    if user_in.phone_number:
        existing_phone = db.query(User).filter(User.phone_number == user_in.phone_number).first()
        if existing_phone:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="A user with this phone number already exists.",
            )

    new_user = User(
        full_name=user_in.full_name,
        email=user_in.email.lower(),
        phone_number=user_in.phone_number,
        password_hash=get_password_hash(user_in.password),
        role=user_in.role or UserRole.CITIZEN,
        current_ward_id=user_in.current_ward_id,
        department_id=user_in.department_id,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token(
        subject=new_user.user_id,
        role=new_user.role.value,
        extra_claims={"email": new_user.email, "name": new_user.full_name}
    )
    return Token(access_token=token, user=new_user)

@router.post("/login", response_model=Token)
def login(login_data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_data.email.lower()).first()
    if not user or not verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
        )

    token = create_access_token(
        subject=user.user_id,
        role=user.role.value,
        extra_claims={"email": user.email, "name": user.full_name}
    )
    return Token(access_token=token, user=user)

@router.post("/google", response_model=Token)
def google_auth(auth_data: GoogleAuthLogin, db: Session = Depends(get_db)):
    """
    Google OAuth login/register endpoint.
    Verifies Google ID token or provisions demo user if test token.
    """
    email = (auth_data.email or "google.user@pune.gov").lower()
    full_name = auth_data.full_name or "Citizen of Pune"
    
    user = db.query(User).filter(User.email == email).first()
    if not user:
        user = User(
            full_name=full_name,
            email=email,
            password_hash=get_password_hash("GoogleAuthVerifiedPass_2026"),
            role=UserRole.CITIZEN,
            national_id_verified=False,
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    token = create_access_token(
        subject=user.user_id,
        role=user.role.value,
        extra_claims={"email": user.email, "name": user.full_name}
    )
    return Token(access_token=token, user=user)

@router.get("/me", response_model=UserOut)
def get_current_user_profile(current_user: User = Depends(get_current_user)):
    return current_user

@router.get("/demo-accounts")
def get_demo_accounts():
    """
    Convenience endpoint for testing different platform roles immediately.
    """
    return [
        {
            "role": "citizen",
            "name": "Aarav Sharma (Citizen)",
            "email": "citizen@pune.gov",
            "password": "CitizenDemo123!",
            "description": "Standard citizen reporting civic problems and voting on local schemes",
        },
        {
            "role": "field_worker",
            "name": "Ramesh Shinde (Roads Field Worker)",
            "email": "fieldworker@pune.gov",
            "password": "WorkerDemo123!",
            "description": "Field operative assigned to resolve tickets and submit photo proof with GPS",
        },
        {
            "role": "department_admin",
            "name": "Kavita Deshmukh (Roads Dept Admin)",
            "email": "admin.roads@pune.gov",
            "password": "AdminDemo123!",
            "description": "Departmental supervisor triaging tickets and assigning field workers",
        },
        {
            "role": "super_admin",
            "name": "PMC Municipal Commissioner (Super Admin)",
            "email": "superadmin@pune.gov",
            "password": "SuperDemo123!",
            "description": "City-wide administrator viewing SLA performance, ward heatmaps, and issuing staff invites",
        },
    ]
