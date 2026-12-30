import Card from '../../../shared/components/Card'
import CpaHelp from './CpaHelp'
import { Line, LineChart, ResponsiveContainer } from 'recharts'

const COUNT_METRICS = new Set(['impressions', 'clicks', 'conversions'])
const LOWER_IS_BETTER = new Set(['cpc', 'cpa'])
const HIGHER_IS_BETTER = new Set(['ctr', 'conversions'])
const DAY_MS = 86_400_000

function getPriorRange(since, until) {
  if (!since || !until) return null

  const periodDays = Math.floor(
    (Date.parse(`${until}T00:00:00Z`) - Date.parse(`${since}T00:00:00Z`)) / DAY_MS,
  ) + 1
  if (!Number.isFinite(periodDays) || periodDays < 1) return null

  const previousEnd = Date.parse(`${since}T00:00:00Z`) - DAY_MS
  const previousStart = previousEnd - (periodDays - 1) * DAY_MS
  const start = new Date(previousStart)
  const end = new Date(previousEnd)
  const dayMonth = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
  const withYear = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
  const range = start.getUTCFullYear() === end.getUTCFullYear()
    ? `${dayMonth.format(start)}–${withYear.format(end)}`
    : `${withYear.format(start)}–${withYear.format(end)}`

  return {
    periodDays,
    tooltip: `vs ${range}`,
  }
}

function SpendSparkline({ daily }) {
  const rows = Array.isArray(daily) ? daily.filter((row) => row.spend != null) : []
  if (rows.length === 0) return null

  return (
    <div className="dash-spend-sparkline" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows} margin={{ top: 4, right: 2, left: 2, bottom: 4 }}>
          <Line
            type="linear"
            dataKey="spend"
            stroke="var(--color-dash-blue)"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

function getDelta(key, current, previous, number, periodDays) {
  if (current == null || previous == null) return null
  const comparison = `vs prior ${periodDays} days`

  const difference = current - previous
  if (difference === 0) {
    return { text: `No change ${comparison}`, tone: 'neutral' }
  }

  if (COUNT_METRICS.has(key) && key !== 'conversions' && previous < 5) {
    return { text: `Was ${number(previous)} ${comparison}`, tone: 'neutral' }
  }

  const tone = LOWER_IS_BETTER.has(key)
    ? difference < 0 ? 'positive' : 'negative'
    : HIGHER_IS_BETTER.has(key)
      ? difference > 0 ? 'positive' : 'negative'
      : 'neutral'

  if (previous === 0) {
    return { text: `New ${comparison}`, tone }
  }

  const change = (difference / Math.abs(previous)) * 100
  const roundedChange = Math.abs(change) < 10
    ? Math.abs(change).toFixed(1)
    : Math.round(Math.abs(change)).toString()
  return {
    text: `${difference > 0 ? '↑' : '↓'} ${roundedChange}% ${comparison}`,
    tone,
  }
}

export default function KpiGrid({ totals, previousTotals, daily, money, number, since, until }) {
  if (!totals) return null
  const priorRange = getPriorRange(since, until)
  const cpm = totals.impressions > 0
    ? (totals.spend / totals.impressions) * 1000
    : null
  const previousCpm = previousTotals?.impressions > 0
    ? (previousTotals.spend / previousTotals.impressions) * 1000
    : null
  const primaryKpis = [
    { key: 'spend', label: 'Spend', value: money(totals.spend) },
    { key: 'impressions', label: 'Impressions', value: number(totals.impressions) },
    { key: 'clicks', label: 'Clicks', value: number(totals.clicks) },
    { key: 'conversions', label: 'Conversions', value: number(totals.conversions) },
  ]
  const secondaryKpis = [
    { key: 'ctr', label: 'CTR', value: totals.ctr == null ? '—' : `${totals.ctr}%` },
    { key: 'cpc', label: 'CPC', value: money(totals.cpc) },
    { key: 'cpm', label: 'CPM', value: cpm == null ? '—' : money(cpm) },
    { key: 'cpa', label: 'CPA', value: money(totals.cpa) },
  ]
  const renderKpi = ({ key, label, value }, index, secondary = false) => {
    const currentMetric = key === 'cpm' ? cpm : totals[key]
    const previousMetric = key === 'cpm' ? previousCpm : previousTotals?.[key]
    const delta = priorRange
      ? getDelta(key, currentMetric, previousMetric, number, priorRange.periodDays)
      : null
    return (
      <Card
        key={label}
        className={`dash-kpi-card dash-enter ${secondary ? 'dash-kpi-card-secondary' : ''} ${key === 'spend' ? 'dash-spend-kpi' : ''} ${key === 'cpa' ? 'dash-kpi-cpa' : ''}`}
        style={{ '--d': `${index * 40}ms` }}
      >
        <div className="dash-kpi-content">
          <div className="dash-kpi-label-row">
            <p className="dash-kpi-label">{label}</p>
            {key === 'cpa' && (
              <CpaHelp
                tooltipId="kpi-cpa-tooltip"
                cpaSpend={totals.cpa_spend}
                cpaConversions={totals.cpa_conversions}
                cpa={totals.cpa}
                money={money}
                number={number}
              />
            )}
          </div>
          <p className={`dash-kpi-value ${value === '—' ? 'text-dash-muted' : 'text-dash-text'}`}>
            {value}
          </p>
          {delta && (
            <p className={`dash-kpi-delta dash-kpi-delta--${delta.tone}`}>
              <span title={priorRange.tooltip} aria-label={`${delta.text}; ${priorRange.tooltip}`}>
                {delta.text}
              </span>
            </p>
          )}
        </div>
        {key === 'spend' && <SpendSparkline daily={daily} />}
      </Card>
    )
  }

  return (
    <section aria-label="Key metrics" className="dash-kpi-grid">
      <div className="dash-kpi-row dash-kpi-row-primary">
        {primaryKpis.map((kpi, index) => renderKpi(kpi, index))}
      </div>
      <div className="dash-kpi-row dash-kpi-row-secondary">
        {secondaryKpis.map((kpi, index) => renderKpi(kpi, index, true))}
      </div>
    </section>
  )
}
