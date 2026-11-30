
import re

from datetime import datetime, timedelta, timezone
from urllib.parse import urlencode

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Form,
    Request
)

from fastapi.responses import (
    RedirectResponse,
    JSONResponse
)

from sqlalchemy.orm import Session

from app.database import get_db

from app.models import (
    OAuthClient,
    AuthorizationCode,
    User,
    UserConsent
)

from app.oauth import (
    generate_authorization_code,
    hash_authorization_code,
    verify_pkce
)

from app.oauth_schemas import ConsentRequest
from app.session_dependencies import get_browser_user
from app.session_routes import verify_origin
from app.auth import create_oauth_access_token


router = APIRouter(
    prefix="/oauth",
    tags=["OAuth 2.0"]
)


AUTHORIZATION_CODE_EXPIRE_MINUTES = 5

AUTH_FRONTEND_URL = "http://localhost:5175"

ALLOWED_SCOPES = {
    "profile",
    "email"
}


def validate_request(
    db,
    response_type,
    client_id,
    redirect_uri,
    code_challenge,
    code_challenge_method,
    state,
    scope
):

    client = db.query(OAuthClient).filter(
        OAuthClient.client_id == client_id
    ).first()

    if client is None:
        raise HTTPException(
            status_code=400,
            detail="Invalid client_id"
        )

    if client.redirect_uri != redirect_uri:
        raise HTTPException(
            status_code=400,
            detail="Invalid redirect_uri"
        )

    if response_type != "code":
        raise HTTPException(
            status_code=400,
            detail="Unsupported response_type"
        )

    if code_challenge_method != "S256":
        raise HTTPException(
            status_code=400,
            detail="Unsupported PKCE method"
        )

    if not re.fullmatch(
        r"[A-Za-z0-9_-]{43}",
        code_challenge
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid code_challenge"
        )

    if not state or len(state) > 512:
        raise HTTPException(
            status_code=400,
            detail="Invalid state"
        )

    requested_scopes = set(scope.split())

    if (
        not requested_scopes
        or not requested_scopes.issubset(ALLOWED_SCOPES)
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid scope"
        )

    normalized_scope = " ".join(
        sorted(requested_scopes)
    )

    return client, normalized_scope


@router.get("/authorize")
def authorize(
    response_type: str,
    client_id: str,
    redirect_uri: str,
    code_challenge: str,
    code_challenge_method: str,
    state: str,
    scope: str = "profile email",
    db: Session = Depends(get_db)
):

    client, normalized_scope = validate_request(
        db,
        response_type,
        client_id,
        redirect_uri,
        code_challenge,
        code_challenge_method,
        state,
        scope
    )

    params = urlencode({
        "response_type": response_type,
        "client_id": client.client_id,
        "redirect_uri": redirect_uri,
        "code_challenge": code_challenge,
        "code_challenge_method": code_challenge_method,
        "state": state,
        "scope": normalized_scope
    })

    return RedirectResponse(
        url=f"{AUTH_FRONTEND_URL}/consent?{params}",
        status_code=302,
        headers={"Cache-Control": "no-store"}
    )


@router.get("/consent")
def get_consent(
    response_type: str,
    client_id: str,
    redirect_uri: str,
    code_challenge: str,
    code_challenge_method: str,
    state: str,
    scope: str = "profile email",
    db: Session = Depends(get_db),
    user: User = Depends(get_browser_user)
):

    client, normalized_scope = validate_request(
        db,
        response_type,
        client_id,
        redirect_uri,
        code_challenge,
        code_challenge_method,
        state,
        scope
    )

    return JSONResponse(
        content={
            "client_id": client.client_id,
            "client_name": client.name,
            "scopes": normalized_scope.split(),
            "user": {
                "id": user.id,
                "full_name": user.full_name,
                "email": user.email
            }
        },
        headers={"Cache-Control": "no-store"}
    )


@router.post("/consent")
def submit_consent(
    data: ConsentRequest,
    request: Request,
    db: Session = Depends(get_db),
    user: User = Depends(get_browser_user)
):

    verify_origin(request)

    client, normalized_scope = validate_request(
        db,
        data.response_type,
        data.client_id,
        data.redirect_uri,
        data.code_challenge,
        data.code_challenge_method,
        data.state,
        data.scope
    )

    if not data.approved:

        params = urlencode({
            "error": "access_denied",
            "state": data.state
        })

        return JSONResponse(
            content={
                "redirect_url": f"{client.redirect_uri}?{params}"
            },
            headers={"Cache-Control": "no-store"}
        )

    consent = db.query(UserConsent).filter(
        UserConsent.user_id == user.id,
        UserConsent.client_id == client.client_id
    ).first()

    if consent is None:

        consent = UserConsent(
            user_id=user.id,
            client_id=client.client_id,
            scope=normalized_scope
        )

        db.add(consent)

    else:
        consent.scope = normalized_scope

    code = generate_authorization_code()

    expires_at = datetime.now(
        timezone.utc
    ) + timedelta(
        minutes=AUTHORIZATION_CODE_EXPIRE_MINUTES
    )

    authorization_code = AuthorizationCode(
        code_hash=hash_authorization_code(code),
        client_id=client.client_id,
        user_id=user.id,
        redirect_uri=client.redirect_uri,
        code_challenge=data.code_challenge,
        code_challenge_method=data.code_challenge_method,
        scope=normalized_scope,
        expires_at=expires_at
    )

    db.add(authorization_code)
    db.commit()

    params = urlencode({
        "code": code,
        "state": data.state
    })

    return JSONResponse(
        content={
            "redirect_url": f"{client.redirect_uri}?{params}"
        },
        headers={"Cache-Control": "no-store"}
    )


@router.post("/token")
def exchange_token(
    grant_type: str = Form(...),
    code: str = Form(...),
    client_id: str = Form(...),
    redirect_uri: str = Form(...),
    code_verifier: str = Form(...),
    db: Session = Depends(get_db)
):

    def oauth_error(error: str):

        return JSONResponse(
            status_code=400,
            content={"error": error},
            headers={"Cache-Control": "no-store"}
        )

    if grant_type != "authorization_code":
        return oauth_error("unsupported_grant_type")

    if not re.fullmatch(
        r"[A-Za-z0-9_-]{43}",
        code
    ):
        return oauth_error("invalid_grant")

    authorization_code = db.query(
        AuthorizationCode
    ).filter(
        AuthorizationCode.code_hash ==
        hash_authorization_code(code)
    ).first()

    if authorization_code is None:
        return oauth_error("invalid_grant")

    if authorization_code.client_id != client_id:
        return oauth_error("invalid_grant")

    if authorization_code.redirect_uri != redirect_uri:
        return oauth_error("invalid_grant")

    expires_at = authorization_code.expires_at

    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(
            tzinfo=timezone.utc
        )

    if expires_at <= datetime.now(timezone.utc):
        return oauth_error("invalid_grant")

    if not verify_pkce(
        code_verifier,
        authorization_code.code_challenge
    ):
        return oauth_error("invalid_grant")

    user_id = authorization_code.user_id
    scope = authorization_code.scope

    if not scope:
        return oauth_error("invalid_grant")

    if db.get(User, user_id) is None:
        return oauth_error("invalid_grant")

    deleted = db.query(AuthorizationCode).filter(
        AuthorizationCode.id == authorization_code.id,
        AuthorizationCode.code_hash ==
        hash_authorization_code(code)
    ).delete(synchronize_session=False)

    if deleted != 1:

        db.rollback()

        return oauth_error("invalid_grant")

    db.commit()

    access_token = create_oauth_access_token(
    user_id=user_id,
    client_id=client_id,
    scope=scope
    )

    return JSONResponse(
        content={
            "access_token": access_token,
            "token_type": "Bearer",
            "expires_in": 1800,
            "scope": scope
        },
        headers={
            "Cache-Control": "no-store",
            "Pragma": "no-cache"
        }
    )
