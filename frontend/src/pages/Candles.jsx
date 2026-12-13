import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { EmptyState, ErrorState, ProductGridSkeleton } from '../components/States';
import { SearchIcon } from '../components/Icons';
import { useProducts } from '../state/ProductsContext';

const SORTS = {
  default: { label: 'Featured', fn: (a, b) => a.id - b.id },
  low: { label: 'Price, low to high', fn: (a, b) => a.price - b.price },
  high: { label: 'Price, high to low', fn: (a, b) => b.price - a.price },
  name: { label: 'Name, A to Z', fn: (a, b) => a.name.localeCompare(b.name) },
};

export default function Candles() {
  const { items, tags, status, error, refresh } = useProducts();
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const tag = params.get('tag') || '';
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'default';

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value && value !== 'default') next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  // Filtering happens here rather than with the API's ?search= because the backend's
  // LIKE is case-sensitive on PostgreSQL ("coffee" would not match "Coffee House").
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((p) => (!tag || p.tag === tag) && (!q || p.name.toLowerCase().includes(q)))
      .sort(SORTS[sort].fn);
  }, [items, search, tag, sort]);

  return (
    <div className="container page">
      <header className="page__head">
        <h1>Candles</h1>
        <p className="lead">Every candle in the shop. Filter by scent or search by name.</p>
      </header>

      <div className="toolbar">
        <div className="search">
          <SearchIcon width={18} height={18} />
          <input
            type="search"
            value={search}
            onChange={(e) => setParam('search', e.target.value)}
            placeholder="Search by name"
            aria-label="Search candles by name"
          />
        </div>
        <label className="select">
          <span className="sr-only">Sort candles</span>
          <select value={sort} onChange={(e) => setParam('sort', e.target.value)}>
            {Object.entries(SORTS).map(([key, s]) => (
              <option key={key} value={key}>{s.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="chips" role="group" aria-label="Filter by scent">
        <button type="button" className={`chip chip--btn ${!tag ? 'is-on' : ''}`} aria-pressed={!tag} onClick={() => setParam('tag', '')}>
          All
        </button>
        {tags.map((t) => (
          <button key={t} type="button" className={`chip chip--btn ${tag === t ? 'is-on' : ''}`} aria-pressed={tag === t} onClick={() => setParam('tag', t)}>
            {t}
          </button>
        ))}
      </div>

      {status === 'loading' || status === 'idle' ? (
        <ProductGridSkeleton count={8} />
      ) : status === 'error' ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : visible.length === 0 ? (
        <EmptyState
          title="No candles match"
          action={<button type="button" className="btn btn--outline" onClick={() => setParams({}, { replace: true })}>Clear filters</button>}
        >
          Try a different name or pick another scent.
        </EmptyState>
      ) : (
        <>
          <p className="muted result-count" aria-live="polite">{visible.length} {visible.length === 1 ? 'candle' : 'candles'}</p>
          <div className="grid">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
