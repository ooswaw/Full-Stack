export function ProductGridSkeleton({ count = 4 }) {
  return (
    <div className="grid" aria-busy="true" aria-label="Loading candles">
      {Array.from({ length: count }, (_, i) => (
        <div className="product-card product-card--skeleton" key={i}>
          <div className="product-card__media skeleton" />
          <div className="product-card__body">
            <span className="skeleton skeleton--line" style={{ width: '30%' }} />
            <span className="skeleton skeleton--line" style={{ width: '70%', height: 22 }} />
            <span className="skeleton skeleton--line" />
            <span className="skeleton skeleton--line" style={{ width: '55%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry, title = "We couldn't load the candles" }) {
  return (
    <div className="state state--error" role="alert">
      <h3>{title}</h3>
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, children, action }) {
  return (
    <div className="state">
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}
