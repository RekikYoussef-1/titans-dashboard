from datetime import date, timedelta
from typing import Annotated
from fastapi import APIRouter, Depends, Path, Query
from app.routes.deps import current_user
from app.services.base import DataError
from app.services.metrics import CONVERSION_OBJECTIVES, summarize
from app.services.alerts import build_alerts
from app.services.mock import MockService

router = APIRouter(tags=["ads"], dependencies=[Depends(current_user)])
service = MockService()  # swap for a MetaService later

Id = Annotated[str, Path(pattern=r"^\d{5,25}$")]
AccountId = Annotated[str, Path(pattern=r"^act_\d{5,25}$")]

@router.get("/businesses")
def businesses():
    return service.businesses()

@router.get("/businesses/{business_id}/accounts")
def accounts(business_id: Id):
    return service.accounts(business_id)

@router.get("/accounts/{account_id}/campaigns")
def campaigns(account_id: AccountId):
    return service.campaigns(account_id)

@router.get("/accounts/{account_id}/report")
def report(account_id: AccountId, since: date, until: date,
           campaign_id: Annotated[str | None, Query(pattern=r"^\d{5,25}$")] = None):
    if not 0 <= (until - since).days <= 92:
        raise DataError(422, "Choose a From date on or before the To date, no more than 92 days apart.")
    selected = service.campaigns(account_id)
    if campaign_id:
        selected = [c for c in selected if c["id"] == campaign_id]
        if not selected:
            raise DataError(404, "Not found")
    by_campaign = {c["id"]: service.insights(c["id"], since, until) for c in selected}
    period_length = (until - since).days + 1
    previous_until = since - timedelta(days=1)
    previous_since = previous_until - timedelta(days=period_length - 1)
    previous_by_campaign = {
        c["id"]: service.insights(c["id"], previous_since, previous_until) for c in selected
    }
    conversion_campaign_ids = {
        c["id"] for c in selected if c.get("objective") in CONVERSION_OBJECTIVES
    }
    rows = [r for group in by_campaign.values() for r in group]
    previous_rows = [r for group in previous_by_campaign.values() for r in group]
    days = sorted({r["date_start"] for r in rows})
    return {
        "totals": summarize(rows, conversion_campaign_ids),
        "previous_totals": (
            summarize(previous_rows, conversion_campaign_ids) if previous_rows else None
        ),
        "daily": [
            {
                "date": d,
                **summarize(
                    [r for r in rows if r["date_start"] == d], conversion_campaign_ids
                ),
            }
            for d in days
        ],
        "campaigns": [{"id": c["id"], "name": c["name"], "status": c["effective_status"],
                       **summarize(by_campaign[c["id"]], conversion_campaign_ids)} for c in selected],
        "alerts": build_alerts(selected, by_campaign, previous_by_campaign),
    }