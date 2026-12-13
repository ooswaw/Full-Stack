import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import ProductImage from '../components/ProductImage';
import QtyStepper from '../components/QtyStepper';
import { ErrorState } from '../components/States';
import { productsApi } from '../api/client';
import { formatPrice } from '../siteConfig';
import { useCart } from '../state/CartContext';
import { useProducts } from '../state/ProductsContext';
import { useToast } from '../state/ToastContext';

export default function ProductDetail() {
  const { id } = useParams();
  const { items } = useProducts();
  const { addItem, openDrawer } = useCart();
  const { notify } = useToast();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    let cancelled = false;
    setProduct(null);
    setError(null);
    setQty(1);
    productsApi
      .get(id)
      .then((p) => !cancelled && setProduct(p))
      .catch((e) => !cancelled && setError(e));
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) {
    return (
      <div className="container page">
        <ErrorState
          title={error.status === 404 ? 'Candle not found' : "We couldn't load this candle"}
          message={error.status === 404 ? "That candle isn't in the shop any more." : error.message}
        />
        <p><Link to="/candles" className="text-link">Back to all candles</Link></p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container page" aria-busy="true">
        <div className="detail">
          <div className="detail__media skeleton" />
          <div className="detail__info">
            <span className="skeleton skeleton--line" style={{ width: '25%' }} />
            <span className="skeleton skeleton--line" style={{ width: '70%', height: 36 }} />
            <span className="skeleton skeleton--line" />
          </div>
        </div>
      </div>
    );
  }

  const related = items.filter((p) => p.tag && p.tag === product.tag && p.id !== product.id).slice(0, 4);

  return (
    <div className="container page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/candles">Candles</Link>
        <span aria-hidden="true">/</span>
        <span>{product.name}</span>
      </nav>

      <div className="detail">
        <div className="detail__media">
          <ProductImage product={product} />
        </div>
        <div className="detail__info">
          {product.tag && (
            <Link to={`/candles?tag=${encodeURIComponent(product.tag)}`} className="chip">{product.tag}</Link>
          )}
          <h1>{product.name}</h1>
          <p className="price price--lg">{formatPrice(product.price)}</p>
          <p className="lead">{product.desc}</p>

          <div className="detail__buy">
            <QtyStepper value={qty} onChange={setQty} />
            <button
              type="button"
              className="btn"
              onClick={() => {
                addItem(product, qty);
                notify(`${qty} × ${product.name} added to your cart`);
                openDrawer();
              }}
            >
              Add to cart
            </button>
          </div>
          <p className="muted">
            Want to send it to someone? <Link to="/gifts" className="text-link">Build a gift box</Link>
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section section--flush">
          <div className="section__head"><h2>More {product.tag} candles</h2></div>
          <div className="grid">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
