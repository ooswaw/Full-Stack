import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { SITE } from '../siteConfig';
import { useAuth } from '../state/AuthContext';
import { useCart } from '../state/CartContext';
import { BagIcon, CloseIcon, FlameIcon, MenuIcon, UserIcon } from './Icons';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/candles', label: 'Candles' },
  { to: '/gifts', label: 'Gifts' },
  { to: '/contact', label: 'Contact us' },
  { to: '/about', label: 'About us' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { count, openDrawer } = useCart();
  const { customer, isLoggedIn } = useAuth();
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="brand" aria-label={`${SITE.name} home`}>
          <FlameIcon width={24} height={24} />
          <span>{SITE.name}</span>
        </Link>

        <nav id="primary-nav" className={`navbar__links ${open ? 'is-open' : ''}`} aria-label="Primary">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'active' : '')}>
              {l.label}
            </NavLink>
          ))}
          {customer?.role === 'admin' && <NavLink to="/admin" className={({ isActive }) => (isActive ? 'active' : '')}>Manage products</NavLink>}
        </nav>

        <div className="navbar__actions">
          <Link
            to={isLoggedIn ? '/account' : '/login'}
            className="icon-btn icon-btn--label"
            aria-label={isLoggedIn ? 'Your account' : 'Log in'}
          >
            <UserIcon />
            <span className="icon-btn__text">{isLoggedIn ? customer.name.split(' ')[0] : 'Log in'}</span>
          </Link>
          <button type="button" className="icon-btn cart-btn" onClick={openDrawer} aria-label={`Open cart, ${count} items`}>
            <BagIcon />
            {count > 0 && <span className="badge">{count}</span>}
          </button>
          <button
            type="button"
            className="icon-btn navbar__toggle"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="primary-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
    </header>
  );
}
