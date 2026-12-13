import { Link } from 'react-router-dom';
import CandleArt from '../components/CandleArt';
import ProductCard from '../components/ProductCard';
import { ErrorState, ProductGridSkeleton } from '../components/States';
import { SITE } from '../siteConfig';
import { useProducts } from '../state/ProductsContext';

export default function Home() {
  const { items, tags, status, error, refresh } = useProducts();
  const featured = items.slice(0, 4);

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <h1>Candles for quieter evenings</h1>
            <p>
              Vanilla, lavender, sandalwood, coffee and more. Pick a scent for the room you want to slow down in,
              or put together a gift box for someone else.
            </p>
            <div className="hero__actions">
              <Link to="/candles" className="btn btn--light">Shop candles</Link>
              <Link to="/gifts" className="btn btn--ghost-light">Build a gift box</Link>
            </div>
          </div>
          <div className="hero__art" aria-hidden="true">
            <CandleArt tag="vanilla" lit withPanel={false} />
          </div>
        </div>
      </section>

      {tags.length > 0 && (
        <section className="scent-strip" aria-label="Browse by scent">
          <div className="container scent-strip__inner">
            <h2>Browse by scent</h2>
            <ul>
              {tags.map((t) => (
                <li key={t}>
                  <Link to={`/candles?tag=${encodeURIComponent(t)}`}>{t}</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container">
          <div className="section__head">
            <h2>From the shelf</h2>
            <Link to="/candles" className="text-link">See all candles</Link>
          </div>
          {status === 'loading' || status === 'idle' ? (
            <ProductGridSkeleton />
          ) : status === 'error' ? (
            <ErrorState message={error} onRetry={refresh} />
          ) : (
            <div className="grid">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="band">
        <div className="container band__inner">
          <div>
            <h2>Choose three, add a note, send it on</h2>
            <p>
              The gift box builder lets you pick up to three candles from the range and write a message to go with them.
            </p>
          </div>
          <Link to="/gifts" className="btn">Start a gift box</Link>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container split">
          <div>
            <h2>Not sure which scent?</h2>
            <p className="lead">
              Tell us the room and the mood and we'll point you to the right candle. Write to {SITE.email} or use the contact page.
            </p>
          </div>
          <div className="split__action">
            <Link to="/contact" className="btn btn--outline">Contact us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
