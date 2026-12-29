import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import { formatMetric, formatAxis, metricLabel } from '../utils/format'

const TOP_LIMIT = 8

const shorten = (text, max) =>
  text.length <= max ? text
    : `${text.slice(0, Math.ceil((max - 1) * 0.6))}…${text.slice(-Math.floor((max - 1) * 0.4))}`

function CampaignTick({ x, y, payload, max, size }) {
  return (
    <text x={x - 10} y={y} dy="0.35em" textAnchor="end" fontSize={size} fill="#1f2429">
      <title>{payload.value}</title>
      {shorten(payload.value, max)}
    </text>
  )
}

function useIsNarrow() {
  const [narrow, setNarrow] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches
  )
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    const onChange = (e) => setNarrow(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return narrow
}

export default function CampaignBarChart({ campaigns, metric, currency = 'EUR' }) {
  const label = metricLabel(metric)
  const isNarrow = useIsNarrow()
  const all = Array.isArray(campaigns) ? campaigns : []

  const top = all
    .filter((c) => c[metric] != null)
    .sort((a, b) => b[metric] - a[metric])
    .slice(0, TOP_LIMIT)

  const rowHeight = isNarrow ? 34 : 40
  const chartHeight = top.length * rowHeight + 40

  return (
    <section className="dash-card-sm p-5">
      <header className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#1f2429]">
          Top {TOP_LIMIT} campaigns by {label}
        </h3>
      </header>

      {all.length === 0 ? (
        <EmptyState text="No campaigns for this selection." />
      ) : top.length === 0 ? (
        <EmptyState text={`No ${label} values for these campaigns.`} />
      ) : (
        <div className="w-full" style={{ height: chartHeight }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={top}
              layout="vertical"
              margin={{ top: 8, right: 24, bottom: 8, left: 8 }}
              barCategoryGap="20%"
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e6ebef" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 11, fill: '#667079' }}
                tickLine={false}
                axisLine={{ stroke: '#e3e6ea' }}
                tickFormatter={(v) => formatAxis(v, metric, currency)}
              />
              <YAxis
                type="category"
                dataKey="name"
                interval={0}
                tickLine={false}
                axisLine={false}
                width={isNarrow ? 130 : 240}
                tick={
                  <CampaignTick
                    max={isNarrow ? 18 : 34}
                    size={isNarrow ? 11 : 12}
                  />
                }
              />
              <Tooltip
                labelFormatter={(name) => name}
                formatter={(v) => [formatMetric(v, metric, currency), label]}
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e3e6ea' }}
              />
              <Bar
                dataKey={metric}
                barSize={isNarrow ? 14 : 18}
                radius={[0, 6, 6, 0]}
                isAnimationActive
                animationDuration={400}
              >
                {top.map((_, i) => (
                  <Cell key={i} fill={i === 0 ? '#1f2429' : '#1fa8db'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}

function EmptyState({ text }) {
  return (
    <div className="grid h-72 w-full place-items-center rounded-xl border border-dashed border-[#e3e6ea] text-xs text-[#667079]">
      {text}
    </div>
  )
}