import { formatMetric, metricLabel } from '../utils/format'
import Card from '../../../shared/components/Card'

const TOP_LIMIT = 8

export default function CampaignBarChart({ campaigns, metric, currency = 'EUR' }) {
  const label = metricLabel(metric)
  const all = Array.isArray(campaigns) ? campaigns : []

  const top = all
    .filter((c) => c[metric] != null)
    .sort((a, b) => b[metric] - a[metric])
    .slice(0, TOP_LIMIT)

  const maximum = top[0]?.[metric] ?? 0

  return (
    <Card as="section" aria-label="Top campaigns" className="dash-top-campaign-card dash-card-padding dash-enter">
      <div className="min-w-0">
        <header className="mb-3">
          <h2 className="dash-section-title">
            Top {TOP_LIMIT} campaigns by {label}
          </h2>
        </header>

        {all.length === 0 ? (
          <EmptyState text="No campaigns for this selection." />
        ) : top.length === 0 ? (
          <EmptyState text={`No ${label} values for these campaigns.`} />
        ) : (
          <ol className="dash-top-campaign-list">
            {top.map((campaign) => {
              const value = campaign[metric]
              const barWidth = maximum > 0 ? (value / maximum) * 100 : 0
              return (
                <li className="dash-top-campaign-item" key={campaign.id}>
                  <p className="dash-top-campaign-name" title={campaign.name}>{campaign.name}</p>
                  <div className="dash-top-campaign-data">
                    <span className="dash-top-campaign-track" aria-hidden="true">
                      <span className="dash-top-campaign-bar" style={{ width: `${barWidth}%` }} />
                    </span>
                    <span className="dash-top-campaign-value">
                      {formatMetric(value, metric, currency)}
                    </span>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </div>
    </Card>
  )
}

function EmptyState({ text }) {
  return (
    <div className="grid h-72 w-full place-items-center rounded-xl border border-dashed border-dash-border-strong text-xs text-dash-muted">
      {text}
    </div>
  )
}