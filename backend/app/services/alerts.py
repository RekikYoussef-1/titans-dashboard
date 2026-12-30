from app.services.metrics import CONVERSION_OBJECTIVES, summarize

NO_CONVERSION_MIN_SPEND = 50
CPA_JUMP_THRESHOLD = 0.30
CPA_MIN_CONVERSIONS = 5
CTR_DROP_THRESHOLD = 0.20
FREQUENCY_INCREASE_THRESHOLD = 0.10
FATIGUE_MIN_IMPRESSIONS = 1_000
def _number(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def _cpa(rows, conversion_campaign_ids=None):
    return summarize(rows, conversion_campaign_ids)["cpa"]


def _ctr(stats):
    if not stats["impressions"]:
        return None
    return stats["clicks"] / stats["impressions"] * 100


def no_conversions_alert(campaign, rows):
    if not rows or campaign.get("objective") not in CONVERSION_OBJECTIVES:
        return None
    stats = summarize(rows)
    if stats["spend"] < NO_CONVERSION_MIN_SPEND or stats["conversions"] not in (None, 0):
        return None
    return {
        "campaign_name": campaign["name"],
        "rule": "no_conversions",
        "message": f"Spent {stats['spend']:.2f} in this period.",
    }


def cost_jump_alert(campaign_name, current_rows, previous_rows, conversion_campaign_ids=None):
    if not current_rows or not previous_rows:
        return None
    current = summarize(current_rows)
    previous = summarize(previous_rows)
    current_cpa = _cpa(current_rows, conversion_campaign_ids)
    previous_cpa = _cpa(previous_rows, conversion_campaign_ids)
    if (current["conversions"] is None or previous["conversions"] is None
            or current["conversions"] < CPA_MIN_CONVERSIONS
            or previous["conversions"] < CPA_MIN_CONVERSIONS
            or current_cpa is None or previous_cpa is None or previous_cpa <= 0):
        return None
    change = current_cpa / previous_cpa - 1
    if current_cpa < previous_cpa * (1 + CPA_JUMP_THRESHOLD):
        return None
    return {
        "campaign_name": campaign_name,
        "rule": "cost_jump",
        "previous_cpa": previous_cpa,
        "current_cpa": current_cpa,
        "message": (
            f"CPA rose from {previous_cpa:.2f} to {current_cpa:.2f} "
            f"({change:.1%}), with {previous['conversions']:g} conversions before "
            f"and {current['conversions']:g} in this period."
        ),
    }


def possible_fatigue_alert(campaign_name, current_rows, previous_rows):
    if not current_rows or not previous_rows:
        return None
    current = summarize(current_rows)
    previous = summarize(previous_rows)
    current_ctr = _ctr(current)
    previous_ctr = _ctr(previous)
    if (current["impressions"] < FATIGUE_MIN_IMPRESSIONS
            or previous["impressions"] < FATIGUE_MIN_IMPRESSIONS
            or current_ctr is None or previous_ctr is None or previous_ctr <= 0):
        return None

    current_frequencies = [_number(row.get("frequency")) for row in current_rows]
    previous_frequencies = [_number(row.get("frequency")) for row in previous_rows]
    current_frequencies = [value for value in current_frequencies if value is not None]
    previous_frequencies = [value for value in previous_frequencies if value is not None]
    if not current_frequencies or not previous_frequencies:
        return None
    current_frequency = sum(current_frequencies) / len(current_frequencies)
    previous_frequency = sum(previous_frequencies) / len(previous_frequencies)
    if previous_frequency <= 0:
        return None

    ctr_change = 1 - current_ctr / previous_ctr
    frequency_change = current_frequency / previous_frequency - 1
    if (current_ctr > previous_ctr * (1 - CTR_DROP_THRESHOLD)
            or current_frequency < previous_frequency * (1 + FREQUENCY_INCREASE_THRESHOLD)):
        return None
    return {
        "campaign_name": campaign_name,
        "rule": "possible_fatigue",
        "previous_ctr": previous_ctr,
        "current_ctr": current_ctr,
        "previous_frequency": previous_frequency,
        "current_frequency": current_frequency,
        "message": (
            f"CTR fell from {previous_ctr:.2f}% to {current_ctr:.2f}% "
            f"({ctr_change:.1%}) while average daily frequency rose from "
            f"{previous_frequency:.2f} to {current_frequency:.2f} "
            f"({frequency_change:.1%}); impressions were {previous['impressions']:,} "
            f"before and {current['impressions']:,} in this period."
        ),
    }


def build_alerts(campaigns, current_by_campaign, previous_by_campaign):
    alerts = []
    for campaign in campaigns:
        campaign_id = campaign["id"]
        current_rows = current_by_campaign.get(campaign_id, [])
        previous_rows = previous_by_campaign.get(campaign_id, [])
        no_conversions = no_conversions_alert(campaign, current_rows)
        if no_conversions:
            alerts.append(no_conversions)
        conversion_campaign_ids = (
            {campaign_id}
            if campaign.get("objective") in CONVERSION_OBJECTIVES
            else set()
        )
        for alert in (
            cost_jump_alert(
                campaign["name"], current_rows, previous_rows, conversion_campaign_ids
            ),
            possible_fatigue_alert(campaign["name"], current_rows, previous_rows),
        ):
            if alert:
                alerts.append(alert)
    return alerts
