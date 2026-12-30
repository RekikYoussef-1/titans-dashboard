import { useEffect, useRef, useState } from 'react'
import { useFetch } from '../hooks/useFetch'
import { formatMetric } from '../utils/format'
import { ALERT_LABELS } from '../utils/alertLabels'
import ErrorState from './ErrorState'
import AttentionList from './AttentionList'
import CampaignTable from './CampaignTable'
import FilterBar from './FilterBar'
import KpiGrid from './KpiGrid'
import PerformanceSection from './PerformanceSection'
import CampaignBarChart from './CampaignBarChart'
import '../dashboard.css'

export default function Dashboard() {
  const [business, setBusiness] = useState('')
  const [account, setAccount] = useState('')
  const [campaign, setCampaign] = useState('')
  const [since, setSince] = useState('2026-11-28')
  const [until, setUntil] = useState('2026-12-27')
  const [metric, setMetric] = useState('spend')
  const [openAlertId, setOpenAlertId] = useState(null)
  const [showAllAlerts, setShowAllAlerts] = useState(false)
  const userChoseBusiness = useRef(false)
  const userChoseAccount = useRef(false)

  const rangeDays = since && until
    ? (new Date(`${until}T00:00:00Z`) - new Date(`${since}T00:00:00Z`)) / 86400000
    : NaN
  const rangeValid = Number.isFinite(rangeDays) && rangeDays >= 0 && rangeDays <= 92
  const rangeError = !rangeValid
    ? 'Choose a From date on or before the To date, no more than 92 days apart.'
    : ''

  const businesses = useFetch('/businesses')
  const accounts = useFetch(business && `/businesses/${business}/accounts`)
  const campaigns = useFetch(account && `/accounts/${account}/campaigns`)
  const report = useFetch(account && rangeValid && `/accounts/${account}/report`,
    { since, until, campaign_id: campaign || undefined })

  useEffect(() => {
    if (!userChoseBusiness.current && !business && businesses.data?.length) {
      setBusiness(businesses.data[0].id)
    }
  }, [business, businesses.data])

  useEffect(() => {
    if (business && !userChoseAccount.current && !account && accounts.data?.length) {
      setAccount(accounts.data[0].id)
    }
  }, [account, accounts.data, business])

  const currency = accounts.data?.find((item) => item.id === account)?.currency
  const selectedAccount = accounts.data?.find((item) => item.id === account)
  const money = (value) => formatMetric(value, 'spend', currency)
  const number = (value) => value == null ? '—' : value.toLocaleString('en')
  const totals = report.data?.totals
  const attentionAlerts = (report.data?.alerts ?? []).map((alert) => ({
    alert,
    campaignRow: report.data.campaigns.find((item) => item.name === alert.campaign_name),
  }))
  const deliveryIssueItems = (report.data?.campaigns ?? [])
    .filter((campaignRow) => campaignRow.status === 'WITH_ISSUES')
    .map((campaignRow) => ({
      id: `delivery-issue-${campaignRow.id}`,
      kind: 'delivery_issue',
      name: campaignRow.name,
      issueType: ALERT_LABELS.delivery_issue,
      keyNumber: 'With issues',
      campaignRow,
    }))
  const accountStatusIssue = selectedAccount && selectedAccount.account_status !== 1
  const attentionItems = [
    ...(accountStatusIssue ? [{
      id: 'account-status',
      kind: 'account_status',
      name: selectedAccount.name,
      issueType: 'Account status',
      keyNumber: `Status ${selectedAccount.account_status}`,
      status: selectedAccount.account_status,
    }] : []),
    ...deliveryIssueItems,
    ...attentionAlerts.map(({ alert, campaignRow }, index) => ({
      id: `${alert.rule}-${alert.campaign_name}-${index}`,
      kind: 'campaign',
      name: alert.campaign_name,
      issueType: ALERT_LABELS[alert.rule] ?? 'Issue',
      keyNumber: alert.rule === 'no_conversions'
        ? `Spend ${money(campaignRow?.spend)}`
        : alert.rule === 'cost_jump'
          ? `CPA ${money(alert.current_cpa)}`
          : `CTR ${alert.current_ctr.toFixed(2)}%`,
      alert,
      campaignRow,
    })),
  ]
  const firstError = businesses.error || accounts.error || campaigns.error || report.error

  const closeAttention = () => {
    setOpenAlertId(null)
    setShowAllAlerts(false)
  }

  const selectCampaign = (value) => {
    closeAttention()
    setCampaign(value)
  }

  const refreshAll = () => {
    closeAttention()
    businesses.refresh()
    if (business) accounts.refresh()
    if (account) campaigns.refresh()
    if (account) report.refresh()
  }

  const lastUpdated = report.lastUpdated || businesses.lastUpdated
  const noData = report.data && (report.data.daily?.length ?? 0) === 0

  return (
    <>
      <FilterBar
        businesses={businesses.data}
        business={business}
        accounts={accounts.data}
        account={account}
        campaigns={campaigns.data}
        campaign={campaign}
        since={since}
        until={until}
        onBusinessChange={(value) => {
          if (value === business) return
          closeAttention()
          userChoseBusiness.current = true
          userChoseAccount.current = false
          setBusiness(value)
          setAccount('')
          setCampaign('')
        }}
        onAccountChange={(value) => {
          closeAttention()
          userChoseAccount.current = true
          setAccount(value)
          setCampaign('')
        }}
        onCampaignChange={selectCampaign}
        onRangeChange={(from, to) => {
          closeAttention()
          setSince(from)
          setUntil(to)
        }}
        onRefresh={refreshAll}
        lastUpdated={lastUpdated}
      />

      {rangeError && <ErrorState code="other" message={rangeError} />}
      {firstError && (
        <ErrorState
          code={firstError.code}
          message={firstError.message}
          onRetry={refreshAll}
        />
      )}
      {report.loading && (
        <p className="mt-3 flex items-center gap-2 text-xs text-dash-muted">
          <span className="dash-spinner" aria-hidden="true" />
          Loading...
        </p>
      )}
      {businesses.data?.length === 0 && (
        <p className="mt-3 text-xs text-dash-muted">No businesses available.</p>
      )}
      {business && accounts.data?.length === 0 && (
        <p className="mt-3 text-xs text-dash-muted">No ad accounts available for this business.</p>
      )}
      {account && rangeValid && noData && (
        <div className="mt-4 rounded-xl border border-dashed border-dash-border-strong bg-dash-surface/70 px-5 py-4 text-xs text-dash-muted">
          No data for this date range. Try a wider range or another account.
        </div>
      )}

      {totals && !noData && !firstError && (
        <div className="dash-content-grid">
          <div className="dash-primary-column">
            <KpiGrid
              totals={totals}
              previousTotals={report.data.previous_totals}
              daily={report.data.daily}
              money={money}
              number={number}
              since={since}
              until={until}
            />
            <PerformanceSection
              daily={report.data.daily}
              currency={currency}
              metric={metric}
              onMetricChange={setMetric}
            />
            <CampaignTable
              campaigns={report.data.campaigns}
              totals={totals}
              money={money}
              number={number}
            />
          </div>
          <aside className="dash-side-rail">
            <AttentionList
              items={attentionItems}
              openAlertId={openAlertId}
              onOpenAlertChange={setOpenAlertId}
              showAllAlerts={showAllAlerts}
              onShowAllAlertsChange={setShowAllAlerts}
              money={money}
              onViewCampaign={selectCampaign}
            />
            <CampaignBarChart
              campaigns={report.data.campaigns}
              metric={metric}
              currency={currency}
            />
          </aside>
        </div>
      )}
    </>
  )
}
