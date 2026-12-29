import logging
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from app.core.config import settings
from app.routes import auth
from app.routes import ads
from app.services.base import DataError
from app.core.errors import MetaError, meta_error_response

logger = logging.getLogger(__name__)

app = FastAPI(title="Titans Media Dashboard API")
app.state.limiter = auth.limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

@app.exception_handler(RequestValidationError)
def invalid_input(request, exc):  # never echo the input back
    return JSONResponse({"detail": "Invalid input"}, status_code=422)

@app.middleware("http")
async def catch_unexpected_errors(request: Request, call_next):
    try:
        return await call_next(request)
    except Exception:
        logger.exception("Unhandled error on %s %s", request.method, request.url.path)
        return JSONResponse({"detail": "Something went wrong. Please try again."}, status_code=500)

app.add_middleware(CORSMiddleware, allow_origins=[settings.frontend_origin],
                   allow_credentials=True, allow_methods=["GET", "POST"],
                   allow_headers=["Authorization", "Content-Type"])
app.include_router(auth.router)

@app.exception_handler(DataError)
def data_error(request, exc):
    return JSONResponse({"detail": exc.message}, status_code=exc.status)

app.include_router(ads.router)

@app.exception_handler(MetaError)
async def handle_meta_error(request, exc: MetaError):
    return meta_error_response(exc)