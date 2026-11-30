
from fastapi import FastAPI, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import engine, Base, get_db
from app import models

from app.schemas import (
    UserCreate,
    UserResponse,
    UserLogin,
    Token
)

from app.auth import (
    hash_password,
    verify_password,
    create_access_token
)

from app.dependencies import get_current_user
from app.seed import seed_clients

from app.oauth_routes import router as oauth_router
from app.session_routes import router as session_router
from app.userinfo_routes import router as userinfo_router


Base.metadata.create_all(bind=engine)

seed_clients()


app = FastAPI(
    title="AuthSystem",
    description="Система централізованої автентифікації та авторизації",
    version="1.0.0"
)


app.include_router(oauth_router)
app.include_router(session_router)
app.include_router(userinfo_router)


@app.get("/")
def root():
    return {
        "message": "AuthSystem API"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


@app.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register(
    user: UserCreate,
    db: Session = Depends(get_db)
):

    existing_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="User already exists"
        )

    new_user = models.User(
        email=user.email,
        full_name=user.full_name,
        hashed_password=hash_password(user.password)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


@app.post("/login", response_model=Token)
def login(
    user: UserLogin,
    db: Session = Depends(get_db)
):

    db_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    if db_user is None or not verify_password(
        user.password,
        db_user.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token(
        data={"sub": str(db_user.id)}
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


@app.get("/me", response_model=UserResponse)
def me(
    current_user: models.User = Depends(get_current_user)
):
    return current_user
