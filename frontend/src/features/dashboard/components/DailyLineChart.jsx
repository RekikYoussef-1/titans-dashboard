import {
  LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { formatMetric, formatAxis, metricLabel } from '../utils/format'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function formatDateShort(iso) {
  if (!iso || iso.length < 10) return iso ?? ''
  const m = parseInt(iso.slice(5, 7), 10)
  const d = parseInt(iso.slice(8, 10), 10)
  return `${MONTHS[m - 1] ?? ''} ${d}`
}

export default function DailyLineChart({ daily, metric, currency = 'EUR' }) {
  const label = metricLabel(metric)
  const rows = Array.isArray(daily) ? daily : []
  const hasData = rows.some((r) => r[metric] != null)

  return (
    <div className="min-w-0">
      <header className="mb-3 flex items-center justify-between">
        <h3 className="dash-section-title">Daily {label}</h3>
      </header>

      {rows.length === 0 ? (
        <EmptyState text="No daily data for this selection." />
      ) : !hasData ? (
        <EmptyState text={`No ${label} values in this period.`} />
      ) : (
        <div className="dash-daily-chart h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rows} margin={{ top: 8, right: 16, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-dash-grid)" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 10, fill: 'var(--color-dash-muted)' }}
                tickLine={false}
                axisLine={{ stroke: 'var(--color-dash-border-strong)' }}
                minTickGap={24}
                tickFormatter={formatDateShort}
              />
              <YAxis
                tick={{ fontSize: 10, fill: 'var(--color-dash-muted)' }}
                tickLine={false}
                axisLine={{ stroke: 'var(--color-dash-border-strong)' }}
                tickFormatter={(v) => formatAxis(v, metric, currency)}
                width={56}
              />
              <Tooltip
                formatter={(v) => [formatMetric(v, metric, currency), label]}
                contentStyle={{
                  fontSize: 12,
                  borderRadius: 8,
                  border: '1px solid var(--color-dash-border-strong)',
                }}
              />
              <Line
                type="linear"
                dataKey={metric}
                stroke="var(--color-dash-blue)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
                connectNulls={false}
                isAnimationActive
                animationDuration={400}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

function EmptyState({ text }) {
  return (
    <div className="grid h-64 w-full place-items-center rounded-xl border border-dashed border-dash-border-strong text-xs text-dash-muted">
      {text}
    </div>
  )
}