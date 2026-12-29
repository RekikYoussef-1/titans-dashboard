// Shared metric metadata for the dashboard.
// Keys match the report API fields: spend, clicks, ctr, conversions.

export const METRICS = [
  { key: 'spend',       label: 'Spend',       kind: 'money'   },
  { key: 'clicks',      label: 'Clicks',      kind: 'count'   },
  { key: 'ctr',         label: 'CTR',         kind: 'percent' },
  { key: 'conversions', label: 'Conversions', kind: 'count'   },
]

const CURRENCY_SYMBOL = { EUR: '€', USD: '$' }
const numberFmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

function currencyFormatter(currency) {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    })
  } catch {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 2,
    })
  }
}

// Full value — used in tooltips and KPI lists. Missing → em dash (never 0).
export function formatMetric(value, metricKey, currency = 'EUR') {
  if (value == null || Number.isNaN(value)) return '—'
  switch (metricKey) {
    case 'spend':
      return currencyFormatter(currency).format(value)
    case 'ctr':
      return `${value.toFixed(2)}%`
    case 'clicks':
    case 'conversions':
      return numberFmt.format(value)
    default:
      return String(value)
  }
}

// Short value — used on chart axes.
export function formatAxis(value, metricKey, currency = 'EUR') {
  if (value == null || Number.isNaN(value)) return ''
  switch (metricKey) {
    case 'spend': {
      const symbol = CURRENCY_SYMBOL[currency] ?? '€'
      if (Math.abs(value) >= 1000) return `${symbol}${(value / 1000).toFixed(1)}k`
      return `${symbol}${value.toFixed(0)}`
    }
    case 'ctr':
      return `${value.toFixed(1)}%`
    case 'clicks':
    case 'conversions':
      if (Math.abs(value) >= 1000) return `${(value / 1000).toFixed(1)}k`
      return String(Math.round(value))
    default:
      return String(value)
  }
}

export function metricLabel(key) {
  return METRICS.find((m) => m.key === key)?.label ?? key
}