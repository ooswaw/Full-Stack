import { useState } from 'react';
import CandleArt from './CandleArt';

// Shows the product photo from the database; falls back to the candle illustration
// when there is no URL or the image fails to load.
export default function ProductImage({ product, className = '' }) {
  const [failed, setFailed] = useState(false);
  if (!product.img || failed) {
    return <CandleArt tag={product.tag} className={className} />;
  }
  return (
    <img
      className={`product-photo ${className}`}
      src={product.img}
      alt={product.name}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
