
import secrets
import hashlib
import base64
import re


def generate_authorization_code() -> str:
    return secrets.token_urlsafe(32)


def hash_authorization_code(code: str) -> str:
    return hashlib.sha256(code.encode("ascii")).hexdigest()


def verify_pkce(
    code_verifier: str,
    code_challenge: str
) -> bool:

    if not re.fullmatch(
        r"[A-Za-z0-9._~-]{43,128}",
        code_verifier
    ):
        return False

    hashed = hashlib.sha256(
        code_verifier.encode("ascii")
    ).digest()

    calculated_challenge = base64.urlsafe_b64encode(
        hashed
    ).decode("ascii").rstrip("=")

    return secrets.compare_digest(
        calculated_challenge,
        code_challenge
    )
