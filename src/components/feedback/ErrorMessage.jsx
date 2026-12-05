export default function ErrorMessage({ title = 'Unable to load this content', message = 'Please try again in a moment.', onRetry }) {
  return (
    <div className="state-panel state-panel--error" role="alert">
      <span className="state-panel__symbol" aria-hidden="true">!</span>
      <h2>{title}</h2>
      <p>{message}</p>
      {onRetry && <button className="button button--secondary" type="button" onClick={onRetry}>Try again</button>}
    </div>
  )
}
