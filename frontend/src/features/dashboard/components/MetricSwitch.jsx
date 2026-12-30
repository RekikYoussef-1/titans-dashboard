import { METRICS } from '../utils/format'

export default function MetricSwitch({ value, onChange }) {
  return (
    <div
      role="group"
      aria-label="Metric"
      className="inline-flex rounded-full border border-dash-border-strong bg-dash-surface p-1"
    >
      {METRICS.map((m) => {
        const active = m.key === value
        return (
          <button
            key={m.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(m.key)}
            className={`min-h-11 cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dash-accent ${
              active
                ? 'bg-dash-active text-white'
                : 'text-dash-muted hover:text-dash-text'
            }`}
          >
            {m.label}
          </button>
        )
      })}
    </div>
  )
}