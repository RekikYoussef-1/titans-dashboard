import Card from '../../../shared/components/Card'
import DateRangePicker from './DateRangePicker'

function Select({ label, name, items = [], value, onChange, first, className = 'min-w-[160px] flex-1' }) {
  return (
    <label className={`dash-filter-label ${className}`}>
      {label}
      <select
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="dash-input dash-select w-full"
      >
        {first != null && <option value="">{first}</option>}
        {items.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
    </label>
  )
}

function formatUpdated(d) {
  if (!d) return '—'
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  const today = new Date()
  const isToday = d.getFullYear() === today.getFullYear()
    && d.getMonth() === today.getMonth()
    && d.getDate() === today.getDate()
  if (isToday) return `Updated today at ${time}`
  const date = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  return `Updated ${date} at ${time}`
}

export default function FilterBar({
  businesses,
  business,
  accounts,
  account,
  campaigns,
  campaign,
  since,
  until,
  onBusinessChange,
  onAccountChange,
  onCampaignChange,
  onRangeChange,
  onRefresh,
  lastUpdated,
}) {
  return (
    <Card as="section" aria-label="Filters" className="dash-card-filter">
      <div className="dash-filter-layout">
        <div className="dash-filter-row">
        <Select
          label="Business"
          name="business"
          items={businesses}
          value={business}
          className="w-full min-w-0 sm:w-auto sm:min-w-[230px] sm:flex-[1.5]"
          onChange={onBusinessChange}
        />
        <Select label="Ad account" name="account" items={accounts} value={account} onChange={onAccountChange} />
        <Select label="Campaign" name="campaign" first="All" items={campaigns} value={campaign} onChange={onCampaignChange} />
        <DateRangePicker since={since} until={until} onApply={onRangeChange} />

          <button
            type="button"
            onClick={onRefresh}
            className="dash-btn-secondary dash-filter-refresh"
          >
            Refresh
          </button>
        </div>
        <span className="dash-filter-updated">{formatUpdated(lastUpdated)}</span>
      </div>
    </Card>
  )
}
