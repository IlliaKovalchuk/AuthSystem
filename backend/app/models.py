
from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    ForeignKey,
    UniqueConstraint
)

from sqlalchemy.sql import func
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


class OAuthClient(Base):
    __tablename__ = "oauth_clients"

    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(String(128), unique=True, index=True, nullable=False)
    name = Column(String(100), nullable=False)
    redirect_uri = Column(String(2048), nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


class AuthorizationCode(Base):
    __tablename__ = "authorization_codes"

    id = Column(Integer, primary_key=True, index=True)
    code_hash = Column(String(64), unique=True, index=True, nullable=False)
    client_id = Column(String(128), nullable=False)
    user_id = Column(Integer, nullable=False)
    redirect_uri = Column(String(2048), nullable=False)
    code_challenge = Column(String(128), nullable=False)

    code_challenge_method = Column(
        String(10),
        nullable=False,
        default="S256"
    )

    scope = Column(
        String(255),
        nullable=False,
        default=""
    )

    expires_at = Column(
        DateTime(timezone=True),
        nullable=False
    )


class UserSession(Base):
    __tablename__ = "user_sessions"

    id = Column(Integer, primary_key=True, index=True)
    session_hash = Column(String(64), unique=True, index=True, nullable=False)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    expires_at = Column(
        DateTime(timezone=True),
        nullable=False
    )


class UserConsent(Base):
    __tablename__ = "user_consents"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "client_id",
            name="unique_user_client_consent"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    client_id = Column(
        String(128),
        ForeignKey("oauth_clients.client_id"),
        nullable=False
    )

    scope = Column(String(255), nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
