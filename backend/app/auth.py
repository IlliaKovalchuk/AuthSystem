
import os
import jwt

from datetime import datetime, timedelta, timezone

from dotenv import load_dotenv
from pwdlib import PasswordHash
from jwt.exceptions import InvalidTokenError


load_dotenv()


SECRET_KEY = os.environ["SECRET_KEY"]

ALGORITHM = "HS256"

ACCESS_TOKEN_EXPIRE_MINUTES = 30

ISSUER = os.getenv(
    "AUTH_ISSUER",
    "http://localhost:5175",
)

INTERNAL_AUDIENCE = "authsystem-api"

USERINFO_AUDIENCE = "authsystem-userinfo"


password_hash = PasswordHash.recommended()


# Password hashing

def hash_password(password: str) -> str:

    return password_hash.hash(password)


def verify_password(
    password: str,
    hashed_password: str,
) -> bool:

    return password_hash.verify(
        password,
        hashed_password,
    )


# Internal access token

def create_access_token(data: dict) -> str:

    now = datetime.now(timezone.utc)

    payload = data.copy()

    payload.update({
        "sub": str(data["sub"]),
        "iss": ISSUER,
        "aud": INTERNAL_AUDIENCE,
        "token_use": "internal_access",
        "iat": now,
        "exp": now + timedelta(
            minutes=ACCESS_TOKEN_EXPIRE_MINUTES
        ),
    })

    return jwt.encode(
        payload,
        SECRET_KEY,
        algorithm=ALGORITHM,
    )


def decode_access_token(token: str):

    try:

        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
            issuer=ISSUER,
            audience=INTERNAL_AUDIENCE,

            options={
                "require": [
                    "sub",
                    "iss",
                    "aud",
                    "iat",
                    "exp",
                    "token_use",
                ]
            },
        )

        if payload["token_use"] != "internal_access":

            return None

        return payload

    except InvalidTokenError:

        return None


# OAuth access token

def create_oauth_access_token(
    user_id: int,
    client_id: str,
    scope: str,
) -> str:

    now = datetime.now(timezone.utc)

    payload = {
        "sub": str(user_id),
        "iss": ISSUER,
        "aud": USERINFO_AUDIENCE,
        "client_id": client_id,
        "scope": scope,
        "token_use": "oauth_access",
        "iat": now,
        "exp": now + timedelta(
            minutes=ACCESS_TOKEN_EXPIRE_MINUTES
        ),
    }

    return jwt.encode(
        payload,
        SECRET_KEY,
        algorithm=ALGORITHM,
    )


def decode_oauth_access_token(token: str):

    try:

        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
            issuer=ISSUER,
            audience=USERINFO_AUDIENCE,

            options={
                "require": [
                    "sub",
                    "iss",
                    "aud",
                    "iat",
                    "exp",
                    "client_id",
                    "scope",
                    "token_use",
                ]
            },
        )

        if payload["token_use"] != "oauth_access":

            return None

        return payload

    except InvalidTokenError:

        return None
