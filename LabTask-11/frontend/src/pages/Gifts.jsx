import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckIcon } from '../components/Icons';
import ProductImage from '../components/ProductImage';
import { EmptyState, ErrorState, ProductGridSkeleton } from '../components/States';
import { formatPrice } from '../siteConfig';
import { useCart } from '../state/CartContext';
import { useProducts } from '../state/ProductsContext';
import { useToast } from '../state/ToastContext';

const MAX_PICKS = 3;
const MAX_NOTE = 200;

export default function Gifts() {
  const { items, status, error, refresh } = useProducts();
  const { addItem, setGift, openDrawer } = useCart();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [picked, setPicked] = useState([]);
  const [note, setNote] = useState('');

  const chosen = useMemo(() => picked.map((id) => items.find((p) => p.id === id)).filter(Boolean), [picked, items]);
  const total = chosen.reduce((sum, p) => sum + p.price, 0);
  const full = picked.length >= MAX_PICKS;

  const toggle = (id) =>
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < MAX_PICKS ? [...cur, id] : cur));

  const addBox = () => {
    chosen.forEach((p) => addItem(p, 1));
    setGift(true, note.trim());
    notify(`Gift box with ${chosen.length} ${chosen.length === 1 ? 'candle' : 'candles'} added to your cart`);
    setPicked([]);
    setNote('');
    openDrawer();
  };

  return (
    <div className="container page">
      <header className="page__head">
        <h1>Gifts</h1>
        <p className="lead">
          Choose up to {MAX_PICKS} candles, write a note and we'll pack them as a gift. Gift wrapping is included.
        </p>
      </header>

      <div className="gift-layout">
        <section aria-label="Choose candles">
          {status === 'loading' || status === 'idle' ? (
            <ProductGridSkeleton count={6} />
          ) : status === 'error' ? (
            <ErrorState message={error} onRetry={refresh} />
          ) : items.length === 0 ? (
            <EmptyState title="No candles to choose from yet">Check back soon.</EmptyState>
          ) : (
            <ul className="pick-grid">
              {items.map((p) => {
                const on = picked.includes(p.id);
                const locked = full && !on;
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      className={`pick ${on ? 'is-on' : ''}`}
                      aria-pressed={on}
                      disabled={locked}
                      onClick={() => toggle(p.id)}
                    >
                      <span className="pick__media"><ProductImage product={p} /></span>
                      <span className="pick__name">{p.name}</span>
                      <span className="muted">{formatPrice(p.price)}</span>
                      {on && <span className="pick__tick" aria-hidden="true"><CheckIcon width={16} height={16} /></span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <aside className="box" aria-label="Your gift box">
          <h2>Your gift box</h2>
          {chosen.length === 0 ? (
            <p className="muted">Pick a candle to start. You can choose up to {MAX_PICKS}.</p>
          ) : (
            <ul className="box__list">
              {chosen.map((p) => (
                <li key={p.id}>
                  <span>{p.name}</span>
                  <span>{formatPrice(p.price)}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="muted box__count">{picked.length} of {MAX_PICKS} chosen</p>

          <div className="field">
            <label htmlFor="gift-note">Gift note</label>
            <textarea
              id="gift-note"
              rows={4}
              maxLength={MAX_NOTE}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Happy birthday. Light this one on a quiet night."
            />
            <p className="field__msg">{note.length}/{MAX_NOTE}</p>
          </div>

          <div className="row row--total">
            <span>Total</span>
            <strong>{formatPrice(total)}</strong>
          </div>
          <button type="button" className="btn btn--block" disabled={chosen.length === 0} onClick={addBox}>
            Add gift box to cart
          </button>
          <button type="button" className="text-link box__link" onClick={() => navigate('/cart')}>
            Go to cart
          </button>
        </aside>
      </div>
    </div>
  );
}
