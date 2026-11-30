
import secrets
import hashlib

from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session

from app.models import User, UserSession


SESSION_COOKIE_NAME = "auth_session"
SESSION_EXPIRE_HOURS = 24


def hash_session_token(token: str) -> str:
    return hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()


def create_session(db: Session, user_id: int) -> str:

    token = secrets.token_urlsafe(32)

    expires_at = datetime.now(timezone.utc) + timedelta(
        hours=SESSION_EXPIRE_HOURS
    )

    session = UserSession(
        session_hash=hash_session_token(token),
        user_id=user_id,
        expires_at=expires_at
    )

    db.add(session)
    db.commit()

    return token


def get_session_user(db: Session, token: str):

    if not token:
        return None

    session = db.query(UserSession).filter(
        UserSession.session_hash == hash_session_token(token)
    ).first()

    if session is None:
        return None

    expires_at = session.expires_at

    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(
            tzinfo=timezone.utc
        )

    if expires_at <= datetime.now(timezone.utc):

        db.delete(session)
        db.commit()

        return None

    return db.get(User, session.user_id)


def delete_session(db: Session, token: str):

    if not token:
        return

    db.query(UserSession).filter(
        UserSession.session_hash == hash_session_token(token)
    ).delete(synchronize_session=False)

    db.commit()
