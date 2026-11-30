
from fastapi import Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.database import get_db

from app.sessions import (
    SESSION_COOKIE_NAME,
    get_session_user
)


def get_browser_user(
    request: Request,
    db: Session = Depends(get_db)
):

    token = request.cookies.get(
        SESSION_COOKIE_NAME
    )

    user = get_session_user(db, token)

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Not authenticated"
        )

    return user
