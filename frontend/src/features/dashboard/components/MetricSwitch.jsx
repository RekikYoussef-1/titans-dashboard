import { METRICS } from '../utils/format'

export default function MetricSwitch({ value, onChange }) {
  return (
    <div
      role="group"
      aria-label="Metric"
      className="inline-flex rounded-full border border-[#e3e6ea] bg-white p-1"
    >
      {METRICS.map((m) => {
        const active = m.key === value
        return (
          <button
            key={m.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(m.key)}
            className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e6e8c] ${
              active
                ? 'bg-[#17191c] text-white'
                : 'text-[#667079] hover:text-[#1f2429]'
            }`}
          >
            {m.label}
          </button>
        )
      })}
    </div>
  )
}