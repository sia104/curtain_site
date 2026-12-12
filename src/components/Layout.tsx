import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { brand } from '../brand';
import { ArrowRight, Close, Menu } from './Icons';

export const navItems = [
  { to: '/collections', label: 'Collections' },
  { to: '/studio', label: 'Design Studio' },
  { to: '/fabrics', label: 'Fabric Library' },
  { to: '/measuring', label: 'Measuring Guide' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/about', label: 'About & Contact' },
];

function BrandMark() {
  const [first, ...rest] = brand.name.split(' ');
  return (
    <Link to="/" className="brand-mark" aria-label={`${brand.name}, home`}>
      {first}&nbsp;{rest.join(' ')}<span aria-hidden="true">.</span>
    </Link>
  );
}

export function Layout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const first = useRef(true);

  useEffect(() => {
    setOpen(false);
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    mainRef.current?.focus({ preventScroll: true });
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="wrap site-header__inner">
          <BrandMark />
          <nav className="primary-nav" aria-label="Main">
            <ul className="nav-list">
              {navItems.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to}>{n.label}</NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <Link to="/submit" className="btn btn--small nav-cta">Submit your design</Link>
          <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((o) => !o)}>
            {open ? <Close /> : <Menu />}
            <span>{open ? 'Close' : 'Menu'}</span>
          </button>
        </div>
        {open && (
          <nav id="mobile-nav" className="mobile-nav" aria-label="Main">
            <ul>
              {[{ to: '/', label: 'Home' }, ...navItems, { to: '/submit', label: 'Submit your design' }].map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} end={n.to === '/'}>
                    {n.label}
                    <ArrowRight width={22} />
                  </NavLink>
                </li>
              ))}
            </ul>
            <p className="small muted">A demonstration site. Nothing you enter is sent anywhere.</p>
          </nav>
        )}
      </header>
      <main id="main" ref={mainRef} tabIndex={-1} style={{ outline: 'none' }}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">{brand.name}.</div>
            <p>{brand.tagline}</p>
          </div>
          <div>
            <h2>Design</h2>
            <ul>
              <li><Link to="/studio">Design Studio</Link></li>
              <li><Link to="/collections">Collections</Link></li>
              <li><Link to="/fabrics">Fabric Library</Link></li>
            </ul>
          </div>
          <div>
            <h2>Guidance</h2>
            <ul>
              <li><Link to="/measuring">Measuring Guide</Link></li>
              <li><Link to="/how-it-works">How It Works</Link></li>
              <li><Link to="/submit">Submit your design</Link></li>
            </ul>
          </div>
          <div>
            <h2>Studio</h2>
            <ul>
              <li><Link to="/about">About & Contact</Link></li>
              <li><span>{brand.contact.email}</span> <span className="small">(placeholder)</span></li>
            </ul>
          </div>
        </div>
        <div className="footer-base">
          <span>Demonstration build. No photos, personal details or orders are collected or sent.</span>
          <span>All imagery is original illustration, not photography.</span>
        </div>
      </div>
    </footer>
  );
}
