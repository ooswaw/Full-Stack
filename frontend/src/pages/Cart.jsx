import { useState } from 'react';
import { Link } from 'react-router-dom';
import Field from '../components/Field';
import { TrashIcon } from '../components/Icons';
import ProductImage from '../components/ProductImage';
import QtyStepper from '../components/QtyStepper';
import { EmptyState } from '../components/States';
import { formatPrice } from '../siteConfig';
import { useAuth } from '../state/AuthContext';
import { useCart } from '../state/CartContext';
import { ordersApi } from '../api/client';

export default function Cart() {
  const { lines, subtotal, count, giftWrap, giftNote, setQty, removeItem, setGift, clear } = useCart();
  const { customer, isLoggedIn } = useAuth();
  const [details, setDetails] = useState({
    name: customer?.name || '',
    phone: customer?.phone || '',
    address: customer?.address || '',
  });
  const [errors, setErrors] = useState({});
  const [order, setOrder] = useState(null);
  const [busy, setBusy] = useState(false);
  const [orderError, setOrderError] = useState('');

  const set = (k) => (e) => setDetails((d) => ({ ...d, [k]: e.target.value }));

  const place = async (e) => {
    e.preventDefault();
    const next = {};
    if (details.name.trim().length < 2) next.name = 'Enter the name for this order.';
    if (details.phone.trim().length < 7) next.phone = 'Enter a phone number we can reach.';
    if (details.address.trim().length < 8) next.address = 'Enter the full delivery address.';
    setErrors(next);
    if (Object.keys(next).length) return;

    if (!isLoggedIn) {
      setOrderError('Please log in or create an account before placing an order.');
      return;
    }
    setBusy(true);
    setOrderError('');
    try {
      const saved = await ordersApi.create({
        name: details.name.trim(), phone: details.phone.trim(), address: details.address.trim(),
        items: lines.map((line) => ({ productId: line.id, quantity: line.qty })),
        giftWrap, giftNote,
      });
      setOrder({ ref: saved.reference, name: details.name.trim(), count, total: saved.total, gift: giftWrap });
      clear();
    } catch (err) {
      setOrderError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (order) {
    return (
      <div className="container page page--narrow">
        <div className="state state--ok" role="status">
          <h1 className="h2">Thank you, {order.name.split(' ')[0]}</h1>
          <p>
            Your order <strong>{order.ref}</strong> for {order.count} {order.count === 1 ? 'candle' : 'candles'} ({formatPrice(order.total)})
            is placed{order.gift ? ' with gift wrapping and your note' : ''}. Keep this reference if you contact us.
          </p>
          <Link to="/candles" className="btn">Keep browsing</Link>
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="container page">
        <header className="page__head"><h1>Your cart</h1></header>
        <EmptyState title="Your cart is empty" action={<Link to="/candles" className="btn">Browse candles</Link>}>
          Add a candle or build a gift box and it will show up here.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="container page">
      <header className="page__head"><h1>Your cart</h1></header>

      <div className="checkout">
        <section aria-label="Items in your cart">
          <ul className="cart-list">
            {lines.map((l) => (
              <li key={l.id} className="cart-line cart-line--wide">
                <div className="cart-line__thumb"><ProductImage product={l} /></div>
                <div className="cart-line__info">
                  <Link to={`/candles/${l.id}`}>{l.name}</Link>
                  <span className="muted">{formatPrice(l.price)} each</span>
                  <QtyStepper value={l.qty} onChange={(q) => setQty(l.id, q)} label={`Quantity for ${l.name}`} />
                </div>
                <strong className="cart-line__total">{formatPrice(l.price * l.qty)}</strong>
                <button type="button" className="icon-btn" onClick={() => removeItem(l.id)} aria-label={`Remove ${l.name}`}>
                  <TrashIcon width={18} height={18} />
                </button>
              </li>
            ))}
          </ul>

          <div className="gift-opt">
            <label className="check">
              <input type="checkbox" checked={giftWrap} onChange={(e) => setGift(e.target.checked)} />
              <span>This order is a gift (free gift wrapping)</span>
            </label>
            {giftWrap && (
              <div className="field">
                <label htmlFor="cart-note">Gift note</label>
                <textarea id="cart-note" rows={3} maxLength={200} value={giftNote} onChange={(e) => setGift(true, e.target.value)} />
                <p className="field__msg">{giftNote.length}/200</p>
              </div>
            )}
          </div>
        </section>

        <form className="summary" onSubmit={place} noValidate>
          <h2>Delivery details</h2>
          {orderError && <p className='alert' role='alert'>{orderError}</p>}
          {!isLoggedIn && (
            <p className="muted">
              <Link to="/login" state={{ from: '/cart' }} className="text-link">Log in</Link> or <Link to="/register" className="text-link">create an account</Link> to place your order.
            </p>
          )}
          <Field label="Name" value={details.name} onChange={set('name')} error={errors.name} autoComplete="name" />
          <Field label="Phone" type="tel" value={details.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" />
          <Field label="Delivery address" multiline rows={3} value={details.address} onChange={set('address')} error={errors.address} autoComplete="street-address" />

          <div className="row"><span>Subtotal ({count} {count === 1 ? 'item' : 'items'})</span><span>{formatPrice(subtotal)}</span></div>
          <div className="row"><span>Gift wrapping</span><span>{giftWrap ? 'Free' : 'Not selected'}</span></div>
          <div className="row row--total"><span>Total</span><strong>{formatPrice(subtotal)}</strong></div>
          <button type="submit" className="btn btn--block" disabled={busy || !isLoggedIn}>{busy ? "Saving order…" : "Place order"}</button>
        </form>
      </div>
    </div>
  );
}
