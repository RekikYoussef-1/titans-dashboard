export default function CpaHelp({
  tooltipId,
  cpaSpend,
  cpaConversions,
  cpa,
  money,
  number,
}) {
  const calculation = cpaSpend == null || cpaConversions == null
    ? 'Sales and leads campaigns'
    : `Sales and leads campaigns: ${money(cpaSpend)} / ${number(cpaConversions)} conversions = ${money(cpa)}`

  return (
    <span className="dash-tooltip">
      <button
        type="button"
        className="dash-tooltip-trigger"
        aria-label="CPA cohort details"
        aria-describedby={tooltipId}
      >
        i
      </button>
      <span id={tooltipId} role="tooltip" className="dash-tooltip-content">
        {calculation}
      </span>
    </span>
  )
}
