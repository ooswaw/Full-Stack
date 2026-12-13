import { Link } from 'react-router-dom';
import { SITE } from '../siteConfig';
import { useAuth } from '../state/AuthContext';
import { FlameIcon } from './Icons';

export default function Footer() {
  const { isLoggedIn, customer } = useAuth();
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <Link to="/" className="brand">
            <FlameIcon width={24} height={24} />
            <span>{SITE.name}</span>
          </Link>
          <p className="footer__blurb">{SITE.tagline}. Browse the range, build a gift box and order online.</p>
        </div>
        <nav aria-label="Shop">
          <h4>Shop</h4>
          <Link to="/candles">All candles</Link>
          <Link to="/gifts">Gift box builder</Link>
          <Link to="/cart">Your cart</Link>
        </nav>
        <nav aria-label="Company">
          <h4>Company</h4>
          <Link to="/about">About us</Link>
          <Link to="/contact">Contact us</Link>
        </nav>
        <nav aria-label="Account">
          <h4>Account</h4>
          {isLoggedIn ? (
            <>
              <Link to="/account">Your details</Link>
{customer?.role === 'admin' && (
  <Link to="/admin">Manage products</Link>
)}
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register">Create an account</Link>
            </>
          )}
        </nav>
      </div>
      <div className="container footer__legal">
        <p>&copy; {new Date().getFullYear()} {SITE.name}</p>
        <p>{SITE.email}</p>
      </div>
    </footer>
  );
}
