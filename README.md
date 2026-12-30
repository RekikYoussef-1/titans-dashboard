# Titans Media: Meta Ads & Business Manager Dashboard

A read-only dashboard for monitoring Business Managers, ad accounts, and campaign performance.
**All data is mocked.** The sample JSON is shaped like Meta Graph API data; the app makes no live Meta calls.

## Features

- Demo login with protected API endpoints
- Business, ad account, campaign, and keyboard-accessible date-range picker (dates can be up to 92 days apart)
- KPIs for spend, impressions, clicks, CTR, CPC, CPM, conversions, and CPA, with same-length previous-period comparisons
- CPA uses spend and conversions from `OUTCOME_SALES` and `OUTCOME_LEADS` campaigns only
- Daily trend chart, Top 8 campaign spend chart, and campaign table
- A read-only **Needs attention** panel with no-conversion, delivery-issue, campaign-performance, and ad-account checks
- Responsive dashboard layout with a right rail on wide screens
- Refresh, last-updated time, and handling for errors, missing data, and permissions

## Requirements

- Python 3.12
- Node.js 20.19+ or 22.12+
- npm

## Run locally

### Backend

From the repository root:

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Create a development `.env` file and choose a demo password. This writes a bcrypt hash, not the plaintext password. If `.env` already exists, the script asks before overwriting it:

```bash
python setup_env.py
uvicorn app.main:app --reload
```

Keep this terminal running. The API and interactive API docs are available at `http://localhost:8000` and `http://localhost:8000/docs`.

### Windows (PowerShell)

Not tested on Windows. From `backend`, use these commands in place of the backend commands above; the frontend commands are unchanged:

```powershell
py -3.12 -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
.\venv\Scripts\python.exe setup_env.py
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

For the mock error scenario, set the variable before starting the backend and remove it afterward:

```powershell
$env:MOCK_ERROR="insufficient_permissions"
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload
Remove-Item Env:MOCK_ERROR
```

### Frontend

In a second terminal, from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` and sign in with `admin@example.com` and the password chosen during backend setup. The development CORS origin and frontend API URL use `localhost`, so use that hostname in the browser rather than `127.0.0.1`.

Sample insights cover `2026-09-29` through `2026-12-27`.

### Simulate Meta errors

With the backend virtual environment active and `APP_ENV=development` in `.env`, start the backend with one supported scenario:

```bash
MOCK_ERROR=insufficient_permissions uvicorn app.main:app --reload
```

Supported values are `expired_token`, `insufficient_permissions`, `rate_limit_reached`, and `data_unavailable`. The mock service applies the selected scenario to its data calls.

## Architecture

```text
React (Vite) -> FastAPI routes -> AdsService -> MockService -> JSON files
```

`AdsService` is the interface for data providers. `MockService` is the only implementation currently in the project; a future Meta-backed service could implement the same interface. The frontend talks only to the backend.

| Choice | Reason |
| --- | --- |
| FastAPI | Input validation and API documentation |
| React, Vite, and Recharts | Component-based UI and charts |
| No database | The prototype is read-only and uses sample data |
| JWT demo login | Keeps the prototype's session-protection flow visible |

## Security notes

- Demo credentials and the JWT secret are read from `.env`; `.env` is excluded from Git.
- Passwords are checked against a bcrypt hash.
- Access tokens last 15 minutes and are kept in browser memory, not local storage.
- Refresh tokens last 7 days, use an HttpOnly, SameSite=Strict cookie, and are rotated when refreshed.
- Login is rate-limited to 5 attempts per minute and uses a generic invalid-credentials response.
- IDs and date ranges are validated, and CORS is restricted to the configured frontend origin.
- Mock Meta errors return safe messages without trace IDs or internal details.

This is a local demo setup. Do not use demo credentials or development cookie settings for a public deployment.

## "Needs attention" checks

Campaign checks run for the selected campaign filter and compare with the immediately preceding period of the same length where required. Comparison checks are skipped when the previous period has no insight rows.

| Check | Rule |
| --- | --- |
| No conversions | `OUTCOME_SALES` or `OUTCOME_LEADS` campaign with spend of at least 50 and 0 or null conversions in the selected period |
| Delivery issue | Campaign whose `effective_status` is `WITH_ISSUES` |
| Cost jump | CPA increased by at least 30%, with at least 5 conversions in each period |
| Possible fatigue | CTR decreased by at least 20% and average daily frequency increased by at least 10%, with at least 1,000 impressions in each period |
| Account status | Warn when the selected ad account's `account_status` is not `1` |

These are starting assumptions, not platform recommendations; tune them with a media buyer before relying on them.

## Possible Meta integration

The following describes a future direction only. No Meta app, credentials, or Graph API integration is included. Verify current Meta permissions, endpoints, API versioning, and review requirements against Meta's documentation before implementation.

### Connection

1. Create a Meta app and request only the permissions needed (for example, `ads_read` and `business_management`). Access to other businesses' assets may require app review.
2. Have a business admin grant access, ideally using a system user limited to the required assets.
3. Store tokens encrypted on the server; never send them to the browser.

### Potential data sources

| Data | Possible Graph API resource |
| --- | --- |
| Businesses | `GET /me/businesses` |
| Ad accounts | Owned and client ad-account edges of a business |
| Campaigns | Campaigns edge of an ad account |
| Daily metrics | Insights edge at campaign level with daily time increments |

Potential insights fields include spend, impressions, clicks, frequency, and actions. Confirm the current API version and supported fields before building the service.

### Integration workflow

1. The user selects filters and the backend validates them.
2. A future `MetaService` calls a pinned Graph API version and follows pagination.
3. Convert numeric insight strings to numbers; confirm currency units and reporting semantics against real responses.
4. Sum metrics first, then calculate CTR, CPC, and CPA from the sums.
5. This prototype counts `purchase` and `lead` actions as conversions; confirm the correct action types for each account.
6. Add short-lived caching and return the same response shape used by the dashboard.

### Errors and limits to account for

- Expired tokens: ask an admin to reconnect.
- Missing permissions: explain what access is missing.
- Rate limits: back off, inspect usage headers, and offer retry.
- Large reports: consider asynchronous Insights jobs.

## Limitations and next steps

- One demo user; no roles or user management
- Revoked refresh tokens and rate limits are held in memory and reset on restart
- Insights are requested per campaign; a production integration should evaluate efficient account-level requests
- No caching, pagination, or request cancellation
- One currency per ad account; no cross-account totals
- No full screen-reader or contrast audit has been completed
- The production build reports a large-bundle warning
- Public deployment needs HTTPS, secure cookies, a configurable frontend API URL, and coordinated frontend/backend origins
- Potential follow-ups: ROAS, audience breakdowns, and ad set/ad drill-down
