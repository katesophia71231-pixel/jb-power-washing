import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useTheme } from "../app/providers/ThemeProvider.jsx";

const navigation = [
  { label: "Overview", to: "/portal", end: true, icon: "◫" },
  { label: "My quotes", to: "/portal/quotes", icon: "▤" },
  { label: "My bookings", to: "/portal/bookings", icon: "▦" },
  { label: "Invoices", to: "/portal/invoices", icon: "▧" },
  { label: "Service history", to: "/portal/history", icon: "↻" },
  { label: "Settings", to: "/portal/settings", icon: "⚙" },
];

export default function CustomerLayout() {
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="portal-shell">
      <header className="portal-header">
        <Link className="portal-brand" to="/">
          <span className="portal-brand-mark">JB</span>
          <span className="portal-brand-copy">
            JB's Power Washing
            <strong>Customer Portal</strong>
          </span>
        </Link>

        <div className="portal-header-actions">
          <span className="portal-preview-label">
            <span /> Preview account
          </span>
          <button
            className="portal-theme-button"
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle colour theme"
          >
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
          <button
            className="portal-menu-button"
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      <div className="portal-body">
        <aside
          className={`portal-sidebar ${menuOpen ? "portal-sidebar--open" : ""}`}
          aria-label="Customer navigation"
        >
          <div className="portal-sidebar-heading">
            <span className="portal-sidebar-label">YOUR ACCOUNT</span>
            <span className="portal-sidebar-caption">Manage your services</span>
          </div>

          <nav className="portal-navigation">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                end={item.end}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `portal-nav-link${isActive ? " portal-nav-link--active" : ""}`
                }
              >
                <span className="portal-nav-icon">{item.icon}</span>
                <span>{item.label}</span>
                <span className="portal-nav-arrow">›</span>
              </NavLink>
            ))}
          </nav>

          <div className="portal-sidebar-help">
            <span className="portal-help-icon">?</span>
            <strong>Need a hand?</strong>
            <p>Have a question about a service or appointment?</p>
            <Link to="/contact">
              Contact our team <span>↗</span>
            </Link>
          </div>

          <Link className="portal-back-link" to="/">
            <span>←</span> Back to website
          </Link>
        </aside>

        {menuOpen && (
          <button
            className="portal-mobile-backdrop"
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation"
          />
        )}

        <main className="portal-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
