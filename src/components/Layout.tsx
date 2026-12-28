import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <svg viewBox="0 0 36 36" width="30" height="30" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#131828" stroke="#6366f1" strokeWidth="1.5" />
              <circle cx="18" cy="18" r="12" stroke="#38bdf8" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="3 3" />
              <path d="M18 6C21 10 22.5 14.5 22.5 20H13.5C13.5 14.5 15 10 18 6Z" fill="#eef2ff" />
              <path d="M18 6C19.6 8.4 20.6 10.8 21.1 13H14.9C15.4 10.8 16.4 8.4 18 6Z" fill="#6366f1" />
              <circle cx="18" cy="15.8" r="1.7" fill="#0b0e17" stroke="#38bdf8" strokeWidth="1" />
              <path d="M13.5 17.5L9.5 23H13.5V17.5Z" fill="#818cf8" />
              <path d="M22.5 17.5L26.5 23H22.5V17.5Z" fill="#818cf8" />
              <path d="M16 23L18 30L20 23H16Z" fill="#38bdf8" />
            </svg>
            <span>Rocket Index</span>
          </Link>
          <nav className="nav-links" aria-label="Primary navigation">
            <NavLink to="/" end>Atlas</NavLink>
            <NavLink to="/vehicles/">Vehicles</NavLink>
            <NavLink to="/lists/">Top 10 Lists</NavLink>
            <NavLink to="/compare/">Compare</NavLink>
            <NavLink to="/about/">About</NavLink>
          </nav>
        </div>
      </header>
      <main className="main-content">{children}</main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <p className="muted">
            Rockets &amp; Spacecraft Index &middot; Open aerospace reference database &middot; Part of the{' '}
            <a href="https://mainindex.fun">mainindex.fun</a> network
          </p>
          <div className="footer-links">
            <Link to="/vehicles/">Vehicles</Link>
            <Link to="/lists/">Lists</Link>
            <Link to="/compare/">Compare</Link>
            <Link to="/about/">About</Link>
            <Link to="/contact/">Contact</Link>
            <Link to="/privacy/">Privacy</Link>
            <Link to="/terms/">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
