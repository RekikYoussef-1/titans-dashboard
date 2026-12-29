from datetime import datetime, timedelta, timezone
from uuid import uuid4
import bcrypt
import jwt
from app.core.config import settings

ALGORITHM = "HS256"

def verify_password(password: str, hashed: str) -> bool:
    data = password.encode()
    if len(data) > 72:  # bcrypt's limit
        return False
    return bcrypt.checkpw(data, hashed.encode())

def create_token(subject: str, token_type: str, lifetime: timedelta) -> str:
    now = datetime.now(timezone.utc)
    payload = {"sub": subject, "type": token_type, "jti": str(uuid4()),
               "iat": now, "exp": now + lifetime}
    return jwt.encode(payload, settings.jwt_secret, algorithm=ALGORITHM)

def decode_token(token: str, expected_type: str) -> dict:
    payload = jwt.decode(token, settings.jwt_secret, algorithms=[ALGORITHM],
                         options={"require": ["sub", "exp", "jti", "type"]})
    if payload["type"] != expected_type:
        raise jwt.InvalidTokenError("Wrong token type")
    return payload