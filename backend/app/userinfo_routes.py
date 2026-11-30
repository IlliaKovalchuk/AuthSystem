
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Response
)

from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)

from sqlalchemy.orm import Session

from app.database import get_db

from app.models import (
    User,
    OAuthClient,
    UserConsent
)

from app.auth import decode_oauth_access_token


router = APIRouter(
    prefix="/oauth",
    tags=["OAuth 2.0"]
)


security = HTTPBearer(
    auto_error=False
)


def invalid_token():

    return HTTPException(
        status_code=401,
        detail="Invalid or expired access token",
        headers={
            "WWW-Authenticate": 'Bearer error="invalid_token"',
            "Cache-Control": "no-store"
        }
    )


@router.get("/userinfo")
def userinfo(
    response: Response,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):

    if credentials is None:
        raise invalid_token()

    payload = decode_oauth_access_token(
        credentials.credentials
    )

    if payload is None:
        raise invalid_token()

    try:
        user_id = int(payload["sub"])

    except (ValueError, TypeError):
        raise invalid_token()

    client_id = payload["client_id"]

    token_scopes = set(
        payload["scope"].split()
    )

    user = db.get(User, user_id)

    if user is None:
        raise invalid_token()

    client = db.query(OAuthClient).filter(
        OAuthClient.client_id == client_id
    ).first()

    if client is None:
        raise invalid_token()

    consent = db.query(UserConsent).filter(
        UserConsent.user_id == user_id,
        UserConsent.client_id == client_id
    ).first()

    if consent is None:
        raise invalid_token()

    allowed_scopes = set(
        consent.scope.split()
    )

    if not token_scopes.issubset(allowed_scopes):
        raise invalid_token()

    result = {
        "sub": str(user.id)
    }

    if "profile" in token_scopes:
        result["name"] = user.full_name

    if "email" in token_scopes:
        result["email"] = user.email

    response.headers["Cache-Control"] = "no-store"

    return result
