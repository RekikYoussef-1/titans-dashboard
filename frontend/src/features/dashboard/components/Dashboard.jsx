import { useState } from 'react'
import { useFetch } from '../hooks/useFetch'
import DailyLineChart from './DailyLineChart'
import CampaignBarChart from './CampaignBarChart'
import MetricSwitch from './MetricSwitch'
import ErrorState from './ErrorState'
import '../dashboard.css'

function Select({ label, name, items = [], value, onChange, first, className = 'min-w-[160px] flex-1' }) {
  return (
    <label className={`flex flex-col gap-1.5 text-xs font-medium text-[#1f2429] ${className}`}>
      {label}
      <select
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="dash-input dash-select w-full"
      >
        <option value="">{first}</option>
        {items.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
      </select>
    </label>
  )
}

function StatusPill({ status }) {
  const tone =
    status === 'ACTIVE'
      ? 'bg-[#0e6e8c] text-white'
      : status === 'WITH_ISSUES'
        ? 'border border-[#f1d4d4] bg-[#fdf6f6] text-[#7a2b2b]'
        : 'bg-[#e3e6ea] text-[#1f2429]'

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${tone}`}>
      {status}
    </span>
  )
}

function CellValue({ value }) {
  if (value === '—') return <span className="text-[#667079]">—</span>
  return value
}

function formatUpdated(d) {
  if (!d) return '—'
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export default function Dashboard() {
  const [business, setBusiness] = useState('')
  const [account, setAccount] = useState('')
  const [campaign, setCampaign] = useState('')
  const [since, setSince] = useState('2026-11-28')
  const [until, setUntil] = useState('2026-12-27')
  const [metric, setMetric] = useState('spend')

  const rangeDays = since && until
    ? (new Date(`${until}T00:00:00Z`) - new Date(`${since}T00:00:00Z`)) / 86400000
    : NaN
  const rangeValid = Number.isFinite(rangeDays) && rangeDays >= 0 && rangeDays <= 92
  const rangeError = !rangeValid
    ? 'Choose a From date on or before the To date, no more than 92 days apart.'
    : ''

  const businesses = useFetch('/businesses')
  const accounts = useFetch(business && `/businesses/${business}/accounts`)
  const campaigns = useFetch(account && `/accounts/${account}/campaigns`)
  const report = useFetch(account && rangeValid && `/accounts/${account}/report`,
    { since, until, campaign_id: campaign || undefined })

  const currency = accounts.data?.find((a) => a.id === account)?.currency
  const selectedAccount = accounts.data?.find((a) => a.id === account)
  const money = (v) => v == null ? '—' : new Intl.NumberFormat('en', { style: 'currency', currency }).format(v)
  const number = (v) => v == null ? '—' : v.toLocaleString('en')
  const t = report.data?.totals

  const firstError = businesses.error || accounts.error || campaigns.error || report.error

  const refreshAll = () => {
    businesses.refresh()
    if (business) accounts.refresh()
    if (account) campaigns.refresh()
    if (account) report.refresh()
  }

  const lastUpdated = report.lastUpdated || businesses.lastUpdated

  const noData =
    report.data &&
    (report.data.daily?.length ?? 0) === 0

  const kpis = t && !firstError ? [
    ['Spend', money(t.spend)],
    ['Impressions', number(t.impressions)],
    ['Clicks', number(t.clicks)],
    ['CTR', t.ctr == null ? '—' : `${t.ctr}%`],
    ['CPC', money(t.cpc)],
    ['Conversions', number(t.conversions)],
    ['CPA', money(t.cpa)],
  ] : []

  return (
    <>
      <section aria-label="Filters" className="dash-card-lg px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-end gap-3">
          <Select label="Business" name="business" first="Choose" items={businesses.data} value={business}
            className="w-full min-w-0 sm:w-auto sm:min-w-[230px] sm:flex-[1.5]"
            onChange={(v) => { setBusiness(v); setAccount(''); setCampaign('') }} />
          <Select label="Ad account" name="account" first="Choose" items={accounts.data} value={account}
            onChange={(v) => { setAccount(v); setCampaign('') }} />
          <Select label="Campaign" name="campaign" first="All" items={campaigns.data} value={campaign} onChange={setCampaign} />
          <label className="flex min-w-[140px] flex-1 flex-col gap-1.5 text-xs font-medium text-[#1f2429] sm:flex-initial">
            From
            <input name="since" type="date" value={since} max={until || undefined} onChange={(e) => setSince(e.target.value)} className="dash-input w-full" />
          </label>
          <label className="flex min-w-[140px] flex-1 flex-col gap-1.5 text-xs font-medium text-[#1f2429] sm:flex-initial">
            To
            <input name="until" type="date" value={until} min={since || undefined} onChange={(e) => setUntil(e.target.value)} className="dash-input w-full" />
          </label>

          <button
            type="button"
            onClick={refreshAll}
            className="dash-btn-secondary"
          >
            Refresh
          </button>
          <span className="text-xs text-[#667079] sm:pb-3">Last updated: {formatUpdated(lastUpdated)}</span>
        </div>
      </section>

      {rangeError && (
        <ErrorState code="other" message={rangeError} />
      )}
      {firstError && (
        <ErrorState
          code={firstError.code}
          message={firstError.message}
          onRetry={refreshAll}
        />
      )}
      {report.loading && (
        <p className="mt-3 flex items-center gap-2 text-xs text-[#667079]">
          <span className="dash-spinner" aria-hidden="true" />
          Loading...
        </p>
      )}
      {!account && <p className="mt-3 text-xs text-[#667079]">Choose a business and an ad account.</p>}
      {account && rangeValid && noData && (
        <div className="mt-4 rounded-xl border border-dashed border-[#e3e6ea] bg-white/70 px-5 py-4 text-xs text-[#667079]">
          No data for this date range. Try a wider range or another account.
        </div>
      )}

      {t && !noData && !firstError && (
        <>
          <section aria-label="Needs attention" className="dash-card-lg dash-enter mt-6 px-5 py-4 sm:px-6">
            <h2 className="text-sm font-semibold text-[#1f2429]">Needs attention</h2>
            <ul className="mt-2 space-y-2 text-sm text-[#667079]">
              {selectedAccount && selectedAccount.account_status !== 1 && (
                <li className="text-[#7a2b2b]">
                  This ad account has status {selectedAccount.account_status}, not 1.
                </li>
              )}
              {report.data.alerts?.map((alert, index) => (
                <li key={`${alert.rule}-${alert.campaign_name}-${index}`}>
                  <span className="font-medium text-[#1f2429]">{alert.campaign_name}:</span> {alert.message}
                </li>
              ))}
              {(!report.data.alerts || report.data.alerts.length === 0) && (
                <li>No issues found by these checks.</li>
              )}
            </ul>
          </section>

          <section aria-label="Key metrics" className="dash-kpi-grid">
            {kpis.map(([label, val], i) => (
              <div
                key={label}
                className={`dash-card-sm dash-enter px-5 py-4 ${label === 'Spend' ? 'col-span-2' : ''}`}
                style={{ '--d': `${i * 40}ms` }}
              >
                <p className="text-xs font-medium uppercase tracking-wide text-[#667079]">{label}</p>
                <p
                  className={`mt-1.5 font-semibold tracking-tight ${
                    label === 'Spend' ? 'text-[28px] sm:text-3xl' : 'text-[22px] sm:text-2xl'
                  } ${val === '—' ? 'text-[#667079]' : 'text-[#1f2429]'}`}
                >
                  {val}
                </p>
              </div>
            ))}
          </section>

          <section className="dash-enter mt-7" style={{ '--d': '120ms' }}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-[#1f2429]">Performance</h2>
              <MetricSwitch value={metric} onChange={setMetric} />
            </div>
            <div className="grid grid-cols-1 gap-4">
              <DailyLineChart
                daily={report.data.daily}
                metric={metric}
                currency={currency}
              />
              <CampaignBarChart
                campaigns={report.data.campaigns}
                metric={metric}
                currency={currency}
              />
            </div>
          </section>

          <section className="dash-card-lg dash-enter mt-7 overflow-hidden" style={{ '--d': '160ms' }}>
            <div className="border-b border-[#edf1f4] px-5 py-4">
              <h2 className="text-base font-semibold text-[#1f2429]">Campaigns</h2>
            </div>
            {report.data.campaigns.length === 0 ? (
              <div className="p-5">
                <div className="grid min-h-[120px] place-items-center rounded-xl border border-dashed border-[#e3e6ea] p-4 text-xs text-[#667079]">
                  No campaigns for this selection.
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="dash-table">
                  <thead>
                    <tr>
                      <th>Campaign</th>
                      <th>Status</th>
                      <th className="num">Spend</th>
                      <th className="num">Clicks</th>
                      <th className="num">Conversions</th>
                      <th className="num">CPA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.data.campaigns.map((c) => (
                      <tr key={c.id}>
                        <td
                          className="max-w-[280px] truncate whitespace-nowrap font-medium text-[#1f2429] sm:max-w-[420px]"
                          title={c.name}
                        >
                          {c.name}
                        </td>
                        <td><StatusPill status={c.status} /></td>
                        <td className="num"><CellValue value={money(c.spend)} /></td>
                        <td className="num"><CellValue value={number(c.clicks)} /></td>
                        <td className="num"><CellValue value={number(c.conversions)} /></td>
                        <td className="num"><CellValue value={money(c.cpa)} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </>
  )
} 