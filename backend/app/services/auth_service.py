"""
Authentication Business Logic Service.
Handles user registration, credential verification, token creation, and profile updates.
"""

from sqlalchemy.orm import Session
from app.models.user import User, UserRole
from app.schemas.user_schema import UserCreate, UserLogin, TokenResponse, UserResponse
from app.core.security import hash_password, verify_password, create_access_token, create_refresh_token
from app.core.exceptions import ConflictException, UnauthorizedException, ResourceNotFoundException


class AuthService:
    @staticmethod
    def register_user(db: Session, user_in: UserCreate) -> User:
        """Registers a new user account if email does not exist."""
        existing_user = db.query(User).filter(User.email == user_in.email).first()
        if existing_user:
            raise ConflictException(f"User with email '{user_in.email}' already exists.")

        hashed_pwd = hash_password(user_in.password)
        new_user = User(
            email=user_in.email,
            hashed_password=hashed_pwd,
            first_name=user_in.first_name,
            last_name=user_in.last_name,
            role=user_in.role
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        return new_user

    @staticmethod
    def authenticate_user(db: Session, login_data: UserLogin) -> TokenResponse:
        """Verifies user credentials and returns JWT Access & Refresh Tokens."""
        user = db.query(User).filter(User.email == login_data.email).first()
        if not user or not verify_password(login_data.password, user.hashed_password):
            raise UnauthorizedException("Invalid email or password.")

        if not user.is_active:
            raise UnauthorizedException("Your account is inactive. Please contact your administrator.")

        access_token = create_access_token(subject=user.email, role=user.role.value)
        refresh_token = create_refresh_token(subject=user.email)

        user_resp = UserResponse.model_validate(user)
        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            user=user_resp
        )
