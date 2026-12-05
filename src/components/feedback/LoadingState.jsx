export default function LoadingState({ label = 'Loading', rows = 3 }) {
  return (
    <div className="loading-state" role="status" aria-label={label}>
      <span className="sr-only">{label}…</span>
      {Array.from({ length: rows }, (_, index) => <span className="skeleton-line" key={index} />)}
    </div>
  )
}
