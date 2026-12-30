import Card from '../../../shared/components/Card'
import CpaHelp from './CpaHelp'

function StatusPill({ status }) {
  const label = {
    ACTIVE: 'Active',
    PAUSED: 'Paused',
    ARCHIVED: 'Archived',
    WITH_ISSUES: 'With issues',
  }[status] ?? status
  const tone =
    status === 'ACTIVE'
      ? 'bg-dash-accent text-white'
      : status === 'WITH_ISSUES'
        ? 'dash-status-delivery'
        : 'bg-dash-border-strong text-dash-text'

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${tone}`}>
      {label}
    </span>
  )
}

function CellValue({ value }) {
  if (value === '—') return <span className="text-dash-muted">—</span>
  return value
}

export default function CampaignTable({ campaigns, totals, money, number }) {
  return (
    <Card as="section" className="dash-card-table dash-enter mt-7 overflow-hidden" style={{ '--d': '160ms' }}>
      <div className="dash-table-heading">
        <h2 className="dash-section-title">Campaigns</h2>
      </div>
      {campaigns.length === 0 ? (
        <div className="p-5">
          <div className="grid min-h-[120px] place-items-center rounded-xl border border-dashed border-dash-border-strong p-4 text-xs text-dash-muted">
            No campaigns for this selection.
          </div>
        </div>
      ) : (
        <div className="dash-table-scroll">
          <table className="dash-table">
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Status</th>
                <th className="num">Spend</th>
                <th className="num">Clicks</th>
                <th className="num">Conversions</th>
                <th className="num">
                  <span className="dash-cpa-header">
                    CPA
                    <CpaHelp
                      tooltipId="table-cpa-tooltip"
                      cpaSpend={totals.cpa_spend}
                      cpaConversions={totals.cpa_conversions}
                      cpa={totals.cpa}
                      money={money}
                      number={number}
                    />
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((campaign) => (
                <tr key={campaign.id}>
                  <td
                    className="max-w-[280px] truncate whitespace-nowrap font-medium text-dash-text sm:max-w-[420px]"
                    title={campaign.name}
                  >
                    {campaign.name}
                  </td>
                  <td><StatusPill status={campaign.status} /></td>
                  <td className="num"><CellValue value={money(campaign.spend)} /></td>
                  <td className="num"><CellValue value={number(campaign.clicks)} /></td>
                  <td className="num"><CellValue value={number(campaign.conversions)} /></td>
                  <td className="num">
                    <CellValue value={money(campaign.cpa)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
