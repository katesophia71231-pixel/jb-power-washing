import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useTheme } from "../app/providers/ThemeProvider.jsx";
import { useAuth } from "../app/providers/AuthProvider.jsx";
import PageTransition from "../components/common/PageTransition.jsx";

const navigation = [
  { label: "Overview", to: "/portal", end: true, icon: "grid" },
  { label: "My quotes", to: "/portal/quotes", icon: "file" },
  { label: "My bookings", to: "/portal/bookings", icon: "calendar" },
  { label: "Invoices", to: "/portal/invoices", icon: "receipt" },
  { label: "Service history", to: "/portal/history", icon: "history" },
];

const iconPaths = {
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z",
  file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8 M8 17h8",
  calendar:
    "M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2z",
  receipt: "M4 2v20l4-2 4 2 4-2 4 2V2l-4 2-4-2-4 2z M8 9h8 M8 13h8",
  history: "M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5 M12 7v5l3 2",
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
  settings:
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.5 2.6-.08-.02a1.7 1.7 0 0 0-1.8.7l-.04.07h-3l-.04-.07a1.7 1.7 0 0 0-1.8-.7l-.08.02-1.5-2.6.06-.06A1.7 1.7 0 0 0 10.4 15l-.08-.04v-3l.08-.04a1.7 1.7 0 0 0-.34-1.88L10 9.98l1.5-2.6.08.02a1.7 1.7 0 0 0 1.8-.7l.04-.07h3l.04.07a1.7 1.7 0 0 0 1.8.7l.08-.02 1.5 2.6-.06.06a1.7 1.7 0 0 0-.34 1.88l.08.04v3z",
  sun: "M12 3v2 M12 19v2 M3 12h2 M19 12h2 M5.64 5.64l1.42 1.42 M16.94 16.94l1.42 1.42 M18.36 5.64l-1.42 1.42 M7.06 16.94l-1.42-1.42 M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  moon: "M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z",
  logout: "M10 17l5-5-5-5 M15 12H3 M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6",
  chevron: "m7 10 5 5 5-5",
  menu: "M4 6h16 M4 12h16 M4 18h16",
};

function Icon({ name, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={iconPaths[name] || iconPaths.grid} />
    </svg>
  );
}

export default function CustomerLayout() {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const accountMenuRef = useRef(null);
  const navigate = useNavigate();

  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Customer";

  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target)
      ) {
        setAccountMenuOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setAccountMenuOpen(false);

    try {
      await logout();
    } finally {
      setLoggingOut(false);
      navigate("/login", { replace: true });
    }
  }

  function closeNavigation() {
    setMenuOpen(false);
    setAccountMenuOpen(false);
  }

  return (
    <div className="portal-shell">
      <header className="portal-header">
        <div className="portal-brand">
          <span className="portal-brand-mark">JB</span>
          <span className="portal-brand-copy">
            <strong>JB's Power Washing</strong>
          </span>
        </div>

        <div className="portal-header-actions">
          <button
            className="portal-menu-button"
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
          >
            <Icon name="menu" size={20} />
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
                onClick={closeNavigation}
                className={({ isActive }) =>
                  `portal-nav-link${isActive ? " portal-nav-link--active" : ""}`
                }
              >
                <span className="portal-nav-icon">
                  <Icon name={item.icon} size={17} />
                </span>

                <span>{item.label}</span>

                <span className="portal-nav-arrow">›</span>
              </NavLink>
            ))}
          </nav>

          <div className="portal-sidebar-help">
            <span className="portal-help-icon">?</span>
            <strong>Need a hand?</strong>
            <p>Have a question about a service or appointment?</p>
            <Link to="/contact" onClick={closeNavigation}>
              Contact our team <span>↗</span>
            </Link>
          </div>

          <div className="portal-account-control" ref={accountMenuRef}>
            {accountMenuOpen && (
              <div className="portal-account-dropdown">
                <div className="portal-dropdown-identity">
                  <span className="portal-dropdown-avatar">{initials}</span>
                  <div>
                    <strong>{fullName}</strong>
                    <small>{user?.email || "Customer account"}</small>
                  </div>
                </div>

                <div className="portal-dropdown-divider" />

                <Link
                  className="portal-dropdown-item"
                  to="/portal/settings"
                  onClick={closeNavigation}
                >
                  <Icon name="settings" size={17} />
                  <span>Account settings</span>
                </Link>

                <button
                  className="portal-dropdown-item"
                  type="button"
                  onClick={toggleTheme}
                >
                  <Icon name={theme === "dark" ? "sun" : "moon"} size={17} />
                  <span>
                    {theme === "dark" ? "Light appearance" : "Dark appearance"}
                  </span>
                  <span className="portal-dropdown-shortcut">
                    {theme === "dark" ? "Dark" : "Light"}
                  </span>
                </button>

                <div className="portal-dropdown-divider" />

                <button
                  className="portal-dropdown-item portal-dropdown-logout"
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                >
                  <Icon name="logout" size={17} />
                  <span>{loggingOut ? "Signing out..." : "Sign out"}</span>
                </button>
              </div>
            )}

            <button
              className={`portal-account-trigger ${
                accountMenuOpen ? "portal-account-trigger--open" : ""
              }`}
              type="button"
              onClick={() => setAccountMenuOpen((open) => !open)}
              aria-expanded={accountMenuOpen}
              aria-haspopup="menu"
              aria-label="Open account menu"
            >
              <span className="portal-account-avatar">{initials}</span>

              <span className="portal-account-details">
                <strong>{fullName}</strong>
                <small>{user?.email || "Customer account"}</small>
              </span>

              <span className="portal-account-chevron">
                <Icon name="chevron" size={17} />
              </span>
            </button>
          </div>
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
          <PageTransition>
            <Outlet />
          </PageTransition>
        </main>
      </div>
    </div>
  );
}
