export function LoadingState({ label = 'Loading...' }) {
  return <p className="state-message" role="status">{label}</p>;
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-card error-state" role="alert">
      <p>{message}</p>
      {onRetry && <button className="secondary-button" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function EmptyState({ title, message }) {
  return <div className="state-card empty-state"><h2>{title}</h2><p>{message}</p></div>;
}
