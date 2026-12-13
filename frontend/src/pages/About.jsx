import { Link } from 'react-router-dom';
import CandleArt from '../components/CandleArt';
import { useProducts } from '../state/ProductsContext';
import { SITE } from '../siteConfig';

export default function About() {
  const { items, tags } = useProducts();
  return (
    <div className="container page">
      <header className="page__head">
        <h1>About us</h1>
        <p className="lead">{SITE.name} is a small candle shop for people who like their evenings slow.</p>
      </header>

      <div className="about">
        <div className="about__text">
          <p>
            We started with a short list of scents we actually like to come home to: vanilla bean, lavender, rose, citrus,
            sandalwood and amber, ocean air, cinnamon and a proper cup of coffee.
          </p>
          <p>
            The range is deliberately small. Each candle has one clear scent family, so choosing one is easy,
            and every candle is described plainly so you know what you're getting before it arrives.
          </p>
          <p>
            You can browse the full range, filter by scent, or put together a gift box with a handwritten-style note.
            If you can't decide, <Link to="/contact" className="text-link">write to us</Link> and we'll help.
          </p>

          <dl className="facts">
            <div><dt>Candles in the shop</dt><dd>{items.length || '–'}</dd></div>
            <div><dt>Scent families</dt><dd>{tags.length || '–'}</dd></div>
          </dl>
        </div>
        <div className="about__art" aria-hidden="true">
          <CandleArt tag="fresh" lit />
        </div>
      </div>
    </div>
  );
}
