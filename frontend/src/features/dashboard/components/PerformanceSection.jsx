import DailyLineChart from './DailyLineChart'
import MetricSwitch from './MetricSwitch'
import Card from '../../../shared/components/Card'

export default function PerformanceSection({ daily, currency, metric, onMetricChange }) {
  return (
    <Card as="section" aria-label="Performance" className="dash-performance-card dash-card-padding dash-enter mt-7" style={{ '--d': '120ms' }}>
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="dash-section-title">Performance</h2>
        <MetricSwitch value={metric} onChange={onMetricChange} />
      </header>
      <div className="grid grid-cols-1 gap-4">
        <DailyLineChart daily={daily} metric={metric} currency={currency} />
      </div>
    </Card>
  )
}
