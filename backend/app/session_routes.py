
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request,
    Response
)

from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import UserLogin, UserResponse
from app.auth import verify_password

from app.sessions import (
    SESSION_COOKIE_NAME,
    SESSION_EXPIRE_HOURS,
    create_session,
    get_session_user,
    delete_session
)


router = APIRouter(
    prefix="/session",
    tags=["Browser Sessions"]
)


ALLOWED_ORIGIN = "http://localhost:5175"
COOKIE_PATH = "/api"


def verify_origin(request: Request):

    origin = request.headers.get("origin")

    if origin != ALLOWED_ORIGIN:
        raise HTTPException(
            status_code=403,
            detail="Invalid request origin"
        )


@router.post("/login", response_model=UserResponse)
def session_login(
    credentials: UserLogin,
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):

    verify_origin(request)

    user = db.query(User).filter(
        User.email == credentials.email
    ).first()

    if user is None or not verify_password(
        credentials.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    old_token = request.cookies.get(
        SESSION_COOKIE_NAME
    )

    if old_token:
        delete_session(db, old_token)

    token = create_session(db, user.id)

    response.delete_cookie(
        key=SESSION_COOKIE_NAME,
        path="/api/session"
    )

    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=SESSION_EXPIRE_HOURS * 3600,
        path=COOKIE_PATH
    )

    response.headers["Cache-Control"] = "no-store"

    return user


@router.get("/me", response_model=UserResponse)
def session_me(
    request: Request,
    response: Response,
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

    response.headers["Cache-Control"] = "no-store"

    return user


@router.post("/logout")
def session_logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):

    verify_origin(request)

    token = request.cookies.get(
        SESSION_COOKIE_NAME
    )

    delete_session(db, token)

    response.delete_cookie(
        key=SESSION_COOKIE_NAME,
        path="/api/session"
    )

    response.delete_cookie(
        key=SESSION_COOKIE_NAME,
        path=COOKIE_PATH,
        httponly=True,
        secure=False,
        samesite="lax"
    )

    response.headers["Cache-Control"] = "no-store"

    return {
        "message": "Successfully logged out"
    }
