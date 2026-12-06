import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useTheme } from "../app/providers/ThemeProvider.jsx";
import PageTransition from "../components/common/PageTransition.jsx";

const navigation = [
  { label: "Services", to: "/services" },
  { label: "About", to: "/about" },
  { label: "Our work", to: "/gallery" },
  { label: "Contact", to: "/contact" },
];

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20.2 15.2A8.5 8.5 0 0 1 8.8 3.8 8.6 8.6 0 1 0 20.2 15.2Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MenuIcon({ open }) {
  return open ? (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="m6 6 12 12M18 6 6 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 7h16M4 12h16M4 17h16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function PublicLayout() {
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="public-shell">
      <header className="site-header">
        <div className="site-header__inner">
          <Link
            className="site-brand"
            to="/"
            onClick={closeMenu}
            aria-label="JB's Power Washing home"
          >
            <span className="site-brand__mark">
              <span>JB</span>
              <span className="site-brand__spark">✦</span>
            </span>
            <span className="site-brand__copy">
              <strong>JB'S</strong>
              <span>POWER WASHING</span>
            </span>
          </Link>

          <nav
            className={`site-nav ${menuOpen ? "site-nav--open" : ""}`}
            aria-label="Main navigation"
          >
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end
                onClick={closeMenu}
                className={({ isActive }) =>
                  `site-nav__link${isActive ? " site-nav__link--active" : ""}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="site-header__actions">
            <button
              className="site-theme-toggle"
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            >
              {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            </button>

            <Link
              className="site-header__quote"
              to="/request-quote"
              onClick={closeMenu}
            >
              Get a free quote
              <span aria-hidden="true">↗</span>
            </Link>

            <button
              className="site-menu-toggle"
              type="button"
              onClick={() => setMenuOpen((current) => !current)}
              aria-label={
                menuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={menuOpen}
            >
              <MenuIcon open={menuOpen} />
            </button>
          </div>
        </div>
      </header>

      <main className="public-main">
        <PageTransition className="public-route-transition">
          <Outlet />
        </PageTransition>
      </main>
    </div>
  );
}
