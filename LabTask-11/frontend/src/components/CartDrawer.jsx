import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../siteConfig';
import { useCart } from '../state/CartContext';
import { CloseIcon, TrashIcon } from './Icons';
import ProductImage from './ProductImage';
import QtyStepper from './QtyStepper';

export default function CartDrawer() {
  const { drawerOpen, closeDrawer, lines, subtotal, setQty, removeItem } = useCart();

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && closeDrawer();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [drawerOpen, closeDrawer]);

  return (
    <>
      <div className={`scrim ${drawerOpen ? 'is-open' : ''}`} onClick={closeDrawer} aria-hidden="true" />
      <aside className={`drawer ${drawerOpen ? 'is-open' : ''}`} aria-label="Shopping cart" aria-hidden={!drawerOpen}>
        <div className="drawer__head">
          <h2>Your cart</h2>
          <button type="button" className="icon-btn" onClick={closeDrawer} aria-label="Close cart" tabIndex={drawerOpen ? 0 : -1}>
            <CloseIcon />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="drawer__empty">
            <p>Your cart is empty.</p>
            <Link to="/candles" className="btn" onClick={closeDrawer} tabIndex={drawerOpen ? 0 : -1}>
              Browse candles
            </Link>
          </div>
        ) : (
          <>
            <ul className="drawer__lines">
              {lines.map((l) => (
                <li key={l.id} className="cart-line">
                  <div className="cart-line__thumb">
                    <ProductImage product={l} />
                  </div>
                  <div className="cart-line__info">
                    <Link to={`/candles/${l.id}`} onClick={closeDrawer} tabIndex={drawerOpen ? 0 : -1}>
                      {l.name}
                    </Link>
                    <span className="muted">{formatPrice(l.price)}</span>
                    <QtyStepper value={l.qty} onChange={(q) => setQty(l.id, q)} label={`Quantity for ${l.name}`} />
                  </div>
                  <button type="button" className="icon-btn" onClick={() => removeItem(l.id)} aria-label={`Remove ${l.name}`} tabIndex={drawerOpen ? 0 : -1}>
                    <TrashIcon width={18} height={18} />
                  </button>
                </li>
              ))}
            </ul>
            <div className="drawer__foot">
              <div className="row">
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              <Link to="/cart" className="btn btn--block" onClick={closeDrawer} tabIndex={drawerOpen ? 0 : -1}>
                Go to checkout
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
