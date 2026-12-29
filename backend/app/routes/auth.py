from datetime import timedelta
import jwt
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, EmailStr, Field
from slowapi import Limiter
from slowapi.util import get_remote_address
from app.core.config import settings
from app.core.security import create_token, decode_token, verify_password
from app.routes.deps import current_user

router = APIRouter(prefix="/auth", tags=["auth"])
limiter = Limiter(key_func=get_remote_address)
revoked: set[str] = set()  # in memory; a database or Redis in production
COOKIE = "refresh_token"

class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=72)

def issue_tokens(response: Response, email: str) -> dict:
    refresh = create_token(email, "refresh", timedelta(days=settings.refresh_token_days))
    response.set_cookie(COOKIE, refresh, httponly=True, secure=settings.cookie_secure,
                        samesite="strict", path="/auth",
                        max_age=settings.refresh_token_days * 86400)
    access = create_token(email, "access", timedelta(minutes=settings.access_token_minutes))
    return {"access_token": access, "token_type": "bearer"}

def read_refresh(request: Request) -> dict:
    try:
        payload = decode_token(request.cookies.get(COOKIE, ""), "refresh")
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Session expired")
    if payload["jti"] in revoked:
        raise HTTPException(401, "Session expired")
    return payload

@router.post("/login")
@limiter.limit("5/minute")
def login(request: Request, body: LoginIn, response: Response):
    password_ok = verify_password(body.password, settings.demo_password_hash)
    if body.email.lower() != settings.demo_email.lower() or not password_ok:
        raise HTTPException(401, "Invalid email or password")
    return issue_tokens(response, settings.demo_email)

@router.post("/refresh")
def refresh(request: Request, response: Response):
    payload = read_refresh(request)
    revoked.add(payload["jti"])  # rotation: each refresh token works once
    return issue_tokens(response, payload["sub"])

@router.post("/logout", status_code=204)
def logout(request: Request, response: Response):
    try:
        revoked.add(read_refresh(request)["jti"])
    except HTTPException:
        pass
    response.delete_cookie(COOKIE, path="/auth")

@router.get("/me")
def me(email: str = Depends(current_user)):
    return {"email": email}