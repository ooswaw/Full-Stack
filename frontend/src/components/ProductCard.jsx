import { Link } from 'react-router-dom';
import { formatPrice } from '../siteConfig';
import { useCart } from '../state/CartContext';
import { useToast } from '../state/ToastContext';
import ProductImage from './ProductImage';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { notify } = useToast();

  return (
    <article className="product-card">
      <Link to={`/candles/${product.id}`} className="product-card__media" aria-label={`View ${product.name}`}>
        <ProductImage product={product} />
      </Link>
      <div className="product-card__body">
        {product.tag && <span className="chip">{product.tag}</span>}
        <h3 className="product-card__name">
          <Link to={`/candles/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="product-card__desc">{product.desc}</p>
        <div className="product-card__foot">
          <span className="price">{formatPrice(product.price)}</span>
          <button
            type="button"
            className="btn btn--small"
            onClick={() => {
              addItem(product);
              notify(`${product.name} added to your cart`);
            }}
          >
            Add to cart
          </button>
        </div>
      </div>
    </article>
  );
}
