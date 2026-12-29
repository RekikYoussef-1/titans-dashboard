import json
from pathlib import Path
from app.services.base import AdsService, DataError
from app.core.config import settings
from app.core.errors import MetaError

DATA = Path(__file__).resolve().parents[1] / "mock_data"

def load(name):
    try:
        return json.loads((DATA / f"{name}.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        raise DataError(503, "Data is unavailable")

def lookup(name, key):
    content = load(name)
    if key not in content:
        raise DataError(404, "Not found")
    return content[key]["data"]

class MockService(AdsService):
    def _maybe_fail(self):
        if settings.mock_error:
            raise MetaError(settings.mock_error)

    def businesses(self):
        self._maybe_fail()
        return load("businesses")["data"]

    def accounts(self, business_id):
        self._maybe_fail()
        return lookup("adaccounts", business_id)

    def campaigns(self, account_id):
        self._maybe_fail()
        return lookup("campaigns", account_id)

    def insights(self, campaign_id, since, until):
        self._maybe_fail()
        rows = load("insights").get(campaign_id, {}).get("data", [])
        return [r for r in rows if since.isoformat() <= r["date_start"] <= until.isoformat()]