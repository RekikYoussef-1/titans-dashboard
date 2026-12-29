export default function ErrorState({ code, message, onRetry, retryLabel = 'Retry' }) {
  const retryable = ['meta_rate_limited', 'meta_unavailable', 'network'].includes(code)

  return (
    <div
      role="alert"
      className="my-4 rounded-xl border border-[#f1d4d4] bg-[#fdf6f6] px-5 py-4 text-sm text-[#7a2b2b]"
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