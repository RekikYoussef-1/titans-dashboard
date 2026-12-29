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
    <section className="dash-card-sm p-5">
      <header className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#1f2429]">Daily {label}</h3>
      </header>

      {rows.length === 0 ? (
        <EmptyState text="No daily data for this selection." />
      ) : !hasData ? (
        <EmptyState text={`No ${label} values in this period.`} />
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rows} margin={{ top: 8, right: 16, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e6ebef" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 10, fill: '#667079' }}
                tickLine={false}
                axisLine={{ stroke: '#e3e6ea' }}
                minTickGap={24}
                tickFormatter={formatDateShort}
              />
              <YAxis
                tick={{ fontSize: 10, fill: '#667079' }}
                tickLine={false}
                axisLine={{ stroke: '#e3e6ea' }}
                tickFormatter={(v) => formatAxis(v, metric, currency)}
                width={56}
              />
              <Tooltip
                formatter={(v) => [formatMetric(v, metric, currency), label]}
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e3e6ea' }}
              />
              <Line
                type="monotone"
                dataKey={metric}
                stroke="#1fa8db"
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
    </section>
  )
}

function EmptyState({ text }) {
  return (
    <div className="grid h-64 w-full place-items-center rounded-xl border border-dashed border-[#e3e6ea] text-xs text-[#667079]">
      {text}
    </div>
  )
}