export default function ErrorState({ code, message, onRetry, retryLabel = 'Retry' }) {
  const retryable = ['meta_rate_limited', 'meta_unavailable', 'network'].includes(code)

  return (
    <div
      role="alert"
      className="my-4 rounded-xl border border-dash-alert-border bg-dash-alert-bg px-5 py-4 text-sm text-dash-alert-text"
    >
      <p className="font-medium">{message}</p>
      {onRetry && retryable && (
        <button
          type="button"
          onClick={onRetry}
          className="dash-btn-secondary dash-btn-secondary-sm mt-3"
        >
          {retryLabel}
        </button>
      )}
    </div>
  )
}