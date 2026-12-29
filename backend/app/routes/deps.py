import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from app.core.security import decode_token

bearer = HTTPBearer(auto_error=False)

def current_user(creds: HTTPAuthorizationCredentials | None = Depends(bearer)) -> str:
    if creds:
        try:
            return decode_token(creds.credentials, "access")["sub"]
        except jwt.InvalidTokenError:
            pass
    raise HTTPException(401, "Not authenticated")