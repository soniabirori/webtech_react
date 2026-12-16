// Shows "Loading…" or an error with a Try again button while API data is not ready.
export default function LoadState({ loading, error, onRetry, children, label = 'Loading…' }) {
  if (loading) {
    return (
      <div className="load-state" role="status">
        <span className="spinner" aria-hidden="true" />
        <p>{label}</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="load-state load-state-error" role="alert">
        <p>{error}</p>
        {onRetry ? <button className="btn btn-outline" type="button" onClick={onRetry}>Try again</button> : null}
      </div>
    );
  }
  return children;
}
