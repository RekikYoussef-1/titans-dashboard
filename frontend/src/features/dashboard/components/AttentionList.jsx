import Card from '../../../shared/components/Card'

function CampaignAlertDetails({ item, campaignRow, money, onViewCampaign }) {
  const message = item.kind === 'delivery_issue'
    ? 'Delivery issue reported by the ad platform.'
    : item.alert.rule === 'no_conversions'
      ? `Spend ${money(campaignRow?.spend)} with ${campaignRow?.conversions ?? 0} conversions.`
      : item.alert.message

  return (
    <Card as="article" className="dash-alert-details">
      <p className="dash-alert-copy" title={message}>{message}</p>
      <button
        type="button"
        onClick={() => onViewCampaign(campaignRow.id)}
        className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full border border-dash-border-strong bg-dash-surface px-4 text-sm font-medium text-dash-text transition-colors duration-150 hover:bg-dash-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dash-accent"
      >
        View campaign <span aria-hidden="true">→</span>
      </button>
    </Card>
  )
}

function AttentionAccordionItem({
  item,
  index,
  isOpen,
  onToggle,
  money,
  onViewCampaign,
}) {
  const panelId = `attention-details-${index}`
  const triggerId = `attention-trigger-${index}`
  const { campaignRow } = item

  return (
    <div className="border-b border-dash-border last:border-b-0">
      <button
        id={triggerId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        className="grid min-h-14 w-full grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-3 gap-y-0.5 px-3 py-2 text-left transition-colors duration-150 hover:bg-dash-page focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-dash-accent"
      >
        <span className={`attention-dot row-span-2 h-2.5 w-2.5 rounded-full ${item.kind === 'delivery_issue' ? 'dash-delivery-dot' : 'bg-dash-warning'}`} />
        <span className="min-w-0 whitespace-normal break-words text-sm font-semibold text-dash-text">{item.name}</span>
        <span className="col-start-2 text-xs text-dash-muted">{item.issueType}</span>
        <span className="col-start-3 row-span-2 whitespace-nowrap text-right text-xs font-medium tabular-nums text-dash-secondary">
          {item.keyNumber}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className={`attention-chevron col-start-4 row-span-2 h-4 w-4 text-dash-muted ${isOpen ? 'is-open' : ''}`}
          fill="none"
        >
          <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div
        id={panelId}
        aria-hidden={!isOpen}
        aria-labelledby={triggerId}
        data-open={isOpen}
        inert={!isOpen}
        className="attention-panel"
      >
        <div className="attention-panel-inner px-3 pb-3">
          {item.kind === 'account_status' ? (
            <Card as="aside" className="dash-card-padding-compact border-l-4 border-l-dash-warning">
              <p className="text-xs font-semibold tracking-wide text-dash-muted">ACCOUNT STATUS</p>
              <p className="mt-1 text-sm text-dash-text">
                {item.name}: This ad account has status {item.status}, not 1.
              </p>
            </Card>
          ) : (
            <CampaignAlertDetails
              item={item}
              campaignRow={campaignRow}
              money={money}
              onViewCampaign={onViewCampaign}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default function AttentionList({
  items,
  openAlertId,
  onOpenAlertChange,
  showAllAlerts,
  onShowAllAlertsChange,
  money,
  onViewCampaign,
}) {
  const visibleItems = showAllAlerts ? items : items.slice(0, 3)

  return (
    <Card as="section" aria-label="Needs attention" className="dash-attention-card dash-enter overflow-hidden p-0">
      <header className="dash-attention-header">
        <h2 className="dash-section-title">Needs attention</h2>
        <span className="dash-attention-count" aria-label={`${items.length} alerts`}>
          {items.length}
        </span>
      </header>
      {items.length === 0 ? (
        <p role="status" className="dash-status-pill m-3">
          <span aria-hidden="true">✓</span>
          No alerts
        </p>
      ) : (
        <>
          {visibleItems.map((item, index) => (
            <AttentionAccordionItem
              key={item.id}
              item={item}
              index={index}
              isOpen={openAlertId === item.id}
              onToggle={() => onOpenAlertChange((current) => current === item.id ? null : item.id)}
              money={money}
              onViewCampaign={onViewCampaign}
            />
          ))}
          {items.length > 3 && (
            <button
              type="button"
              aria-expanded={showAllAlerts}
              onClick={() => onShowAllAlertsChange((current) => !current)}
              className="min-h-11 w-full px-3 text-left text-sm font-medium text-dash-text transition-colors duration-150 hover:bg-dash-page focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-dash-accent"
            >
              {showAllAlerts ? 'Show fewer' : `Show all (${items.length})`}
            </button>
          )}
        </>
      )}
    </Card>
  )
}
