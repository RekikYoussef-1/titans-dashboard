"""
Meta error catalogue -> safe HTTP responses.

Keys match backend/app/mock_data/errors.json exactly.
Never return trace IDs (fbtrace_id) or internal detail.
An expired Meta token must NOT return 401 (frontend uses 401 for our own
session expiry) -> use 502.
"""
from fastapi.responses import JSONResponse


META_ERRORS = {
    "expired_token": {
        "code": "meta_token_expired",
        "http": 502,
        "message": "The Meta access token has expired. Ask an admin to reconnect the integration.",
    },
    "insufficient_permissions": {
        "code": "meta_permission_denied",
        "http": 403,
        "message": "This account does not grant permission to read the requested Meta data.",
    },
    "rate_limit_reached": {
        "code": "meta_rate_limited",
        "http": 429,
        "message": "Meta API rate limit reached. Try again in a few minutes.",
    },
    "data_unavailable": {
        "code": "meta_unavailable",
        "http": 503,
        "message": "Meta data is temporarily unavailable. Try again later.",
    },
}


class MetaError(Exception):
    def __init__(self, scenario: str):
        info = META_ERRORS.get(scenario)
        if not info:
            raise ValueError(f"Unknown Meta error scenario: {scenario}")
        self.scenario = scenario
        self.info = info
        super().__init__(info["message"])


def meta_error_response(err: MetaError) -> JSONResponse:
    info = err.info
    return JSONResponse(
        status_code=info["http"],
        content={"error": {"code": info["code"], "message": info["message"]}},
    )