CONVERSIONS = {"purchase", "lead"}  # never add omni_purchase too
CONVERSION_OBJECTIVES = {"OUTCOME_SALES", "OUTCOME_LEADS"}

def conversions(row):
    values = [float(a["value"]) for a in row.get("actions", []) if a["action_type"] in CONVERSIONS]
    return sum(values) if values else None

def ratio(a, b, factor=1):
    return round(a / b * factor, 2) if b else None

def summarize(rows, conversion_campaign_ids=None):
    spend = sum(float(r.get("spend", 0)) for r in rows)
    impressions = sum(int(r.get("impressions", 0)) for r in rows)
    clicks = sum(int(r.get("clicks", 0)) for r in rows)
    found = [c for r in rows if (c := conversions(r)) is not None]
    total = sum(found) if found else None
    cpa_rows = (
        rows if conversion_campaign_ids is None
        else [r for r in rows if r["campaign_id"] in conversion_campaign_ids]
    )
    cpa_conversions = sum(
        value for r in cpa_rows if (value := conversions(r)) is not None
    )
    cpa_spend = sum(float(r.get("spend", 0)) for r in cpa_rows)
    return {"spend": round(spend, 2), "impressions": impressions, "clicks": clicks,
            "ctr": ratio(clicks, impressions, 100), "cpc": ratio(spend, clicks),
            "conversions": total, "cpa_spend": round(cpa_spend, 2),
            "cpa_conversions": cpa_conversions,
            "cpa": ratio(cpa_spend, cpa_conversions)}