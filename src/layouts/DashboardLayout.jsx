import { useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useTheme } from "../app/providers/ThemeProvider.jsx";
import { useAuth } from "../app/providers/AuthProvider.jsx";
import PageTransition from "../components/common/PageTransition.jsx";

const groups = [
  {
    label: "WORKSPACE",
    links: [
      ["Overview", "/dashboard", "grid"],
      ["Quotes", "/dashboard/quotes", "file"],
      ["Bookings", "/dashboard/bookings", "calendar"],
      ["Calendar", "/dashboard/calendar", "calendarDays"],
    ],
  },
  {
    label: "MANAGEMENT",
    links: [
      ["Customers", "/dashboard/customers", "users"],
      ["Staff", "/dashboard/staff", "user"],
      ["Services", "/dashboard/services", "layers"],
      ["Invoices", "/dashboard/invoices", "receipt"],
      ["Payments", "/dashboard/payments", "creditCard"],
      ["Expenses", "/dashboard/expenses", "wallet"],
    ],
  },
  {
    label: "OPERATIONS",
    links: [
      ["Inventory", "/dashboard/inventory", "package"],
      ["Equipment", "/dashboard/equipment", "settings"],
      ["Marketing", "/dashboard/marketing", "megaphone"],
      ["Analytics", "/dashboard/analytics", "chart"],
      ["Notifications", "/dashboard/notifications", "bell"],
    ],
  },
  {
    label: "CONFIGURATION",
    links: [
      ["Website editor", "/dashboard/website", "monitor"],
      ["Settings", "/dashboard/settings", "settings"],
    ],
  },
];

const iconPaths = {
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z",
  file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8 M8 17h8",
  calendar:
    "M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2z",
  calendarDays:
    "M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2z M8 14h.01 M12 14h.01 M16 14h.01 M8 18h.01 M12 18h.01",
  users:
    "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M20 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
  layers: "m12 2 9 5-9 5-9-5 9-5z M3 12l9 5 9-5 M3 17l9 5 9-5",
  receipt: "M4 2v20l4-2 4 2 4-2 4 2V2l-4 2-4-2-4 2z M8 9h8 M8 13h8",
  creditCard: "M2 6h20v12H2z M2 10h20 M6 15h4",
  wallet: "M3 5h18v15H3z M3 5l2-3h14 M16 13h5 M17 13h.01",
  package: "m12 2 9 5-9 5-9-5 9-5z M3 7v10l9 5 9-5V7 M12 12v10",
  settings:
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.5 2.6-.08-.02a1.7 1.7 0 0 0-1.8.7l-.04.07h-3l-.04-.07a1.7 1.7 0 0 0-1.8-.7l-.08.02-1.5-2.6.06-.06A1.7 1.7 0 0 0 10.4 15l-.08-.04v-3l.08-.04a1.7 1.7 0 0 0-.34-1.88L10 9.98l1.5-2.6.08.02a1.7 1.7 0 0 0 1.8-.7l.04-.07h3l.04.07a1.7 1.7 0 0 0 1.8.7l.08-.02 1.5 2.6-.06.06a1.7 1.7 0 0 0-.34 1.88l.08.04v3z",
  megaphone: "m3 11 18-5v12L3 13z M11 14l2 7H8l-2-8 M21 10v4",
  chart: "M3 3v18h18 M8 15l4-4 4 3 5-7",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4",
  monitor: "M3 4h18v13H3z M8 21h8 M12 17v4",
  sun: "M12 3v2 M12 19v2 M3 12h2 M19 12h2 M5.64 5.64l1.42 1.42 M16.94 16.94l1.42 1.42 M18.36 5.64l-1.42 1.42 M7.06 16.94l-1.42 1.42 M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  moon: "M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z",
  menu: "M4 6h16 M4 12h16 M4 18h16",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.35-4.35",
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

function getRoleLabel(roles = []) {
  const labels = {
    owner: "Owner",
    admin: "Administrator",
    manager: "Manager",
    staff: "Staff",
  };

  const role = ["owner", "admin", "manager", "staff"].find((item) =>
    roles.includes(item),
  );

  return labels[role] || "Workspace user";
}

export default function DashboardLayout() {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    "Workspace user";

  const initials = fullName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const roleLabel = getRoleLabel(user?.roles);

  const currentLink = groups
    .flatMap((group) => group.links)
    .find(([, path]) =>
      path === "/dashboard"
        ? location.pathname === path
        : location.pathname.startsWith(path),
    );

  const pageTitle = currentLink?.[0] || "Workspace";

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();
    } finally {
      setLoggingOut(false);
      navigate("/login", { replace: true });
    }
  }

  return (
    <div className="dashboard-shell">
      {sidebarOpen && (
        <button
          className="dashboard-backdrop"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`dashboard-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <Link
          className="dashboard-brand"
          to="/dashboard"
          onClick={() => setSidebarOpen(false)}
        >
          <span className="dashboard-brand-mark">JB</span>
          <span className="dashboard-brand-copy">
            <strong>JB's Workspace</strong>
            <small>POWER WASHING, LLC</small>
          </span>
        </Link>

        <div className="dashboard-sidebar-scroll">
          {groups.map((group) => (
            <section className="dashboard-nav-group" key={group.label}>
              <span className="dashboard-nav-label">{group.label}</span>

              <nav className="dashboard-nav" aria-label={group.label}>
                {group.links.map(([label, path, icon]) => (
                  <NavLink
                    key={path}
                    to={path}
                    end={path === "/dashboard"}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `dashboard-nav-link ${isActive ? "is-active" : ""}`
                    }
                  >
                    <span className="dashboard-nav-icon">
                      <Icon name={icon} size={17} />
                    </span>
                    <span className="dashboard-nav-text">{label}</span>
                    {label === "Notifications" && (
                      <span className="dashboard-nav-count">3</span>
                    )}
                  </NavLink>
                ))}
              </nav>
            </section>
          ))}
        </div>

        <div className="dashboard-sidebar-footer">
          <div className="dashboard-workspace-status">
            <span className="dashboard-status-indicator" />
            <div>
              <strong>Workspace ready</strong>
              <small>Connected account</small>
            </div>
          </div>

          <button
            className="dashboard-theme-button"
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} appearance`}
          >
            <span className="dashboard-theme-icon">
              <Icon name={theme === "dark" ? "sun" : "moon"} size={17} />
            </span>
            <span>
              {theme === "dark" ? "Light appearance" : "Dark appearance"}
            </span>
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="dashboard-topbar-left">
            <button
              className="dashboard-menu-button"
              type="button"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
            >
              <Icon name="menu" size={20} />
            </button>

            <div className="dashboard-breadcrumb">
              <span>Workspace</span>
              <span className="dashboard-breadcrumb-divider">/</span>
              <strong>{pageTitle}</strong>
            </div>
          </div>

          <div className="dashboard-topbar-right">
            <label className="dashboard-search">
              <span className="dashboard-search-icon">
                <Icon name="search" size={16} />
              </span>
              <input
                type="search"
                placeholder="Search workspace..."
                aria-label="Search workspace"
              />
              <kbd>Ctrl K</kbd>
            </label>

            <button
              className="dashboard-topbar-icon"
              type="button"
              aria-label="Notifications"
              title="Notifications"
            >
              <Icon name="bell" size={18} />
              <span />
            </button>

            <div className="dashboard-profile">
              <span className="dashboard-profile-avatar">{initials}</span>
              <div>
                <strong>{fullName}</strong>
                <small>{roleLabel}</small>
              </div>
              <button
                className="dashboard-logout-button"
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                {loggingOut ? "Signing out..." : "Sign out"}
              </button>
            </div>
          </div>
        </header>

        <div className="dashboard-content">
          <PageTransition>
            <Outlet />
          </PageTransition>
        </div>
      </main>
    </div>
  );
}
