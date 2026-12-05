import { useMemo, useState } from "react";

const initialNotifications = [
  {
    id: 1,
    title: "New quote request received",
    message: "A new driveway cleaning quote request is waiting for review.",
    category: "Quotes",
    priority: "High",
    time: "12 minutes ago",
    date: "2026-12-05",
    read: false,
  },
  {
    id: 2,
    title: "Invoice payment recorded",
    message: "A payment of $100.00 was recorded against invoice INV-2026-002.",
    category: "Payments",
    priority: "Normal",
    time: "38 minutes ago",
    date: "2026-12-05",
    read: false,
  },
  {
    id: 3,
    title: "Booking confirmed",
    message: "Sarah Mitchell's house washing booking is confirmed.",
    category: "Bookings",
    priority: "Normal",
    time: "1 hour ago",
    date: "2026-12-05",
    read: false,
  },
  {
    id: 4,
    title: "Equipment maintenance reminder",
    message: "A registered equipment asset has a maintenance date approaching.",
    category: "Equipment",
    priority: "High",
    time: "3 hours ago",
    date: "2026-12-05",
    read: true,
  },
  {
    id: 5,
    title: "Low inventory reminder",
    message: "A stock item is at or below its recorded reorder threshold.",
    category: "Inventory",
    priority: "High",
    time: "Yesterday",
    date: "2026-12-04",
    read: true,
  },
  {
    id: 6,
    title: "Campaign completed",
    message: "Your Autumn Property Care campaign has reached its end date.",
    category: "Marketing",
    priority: "Low",
    time: "2 days ago",
    date: "2026-12-03",
    read: true,
  },
];

const categories = [
  "All",
  "Bookings",
  "Quotes",
  "Payments",
  "Equipment",
  "Inventory",
  "Marketing",
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeFilter, setActiveFilter] = useState("All");

  const unreadCount = notifications.filter((item) => !item.read).length;

  const filtered = useMemo(() => {
    return notifications.filter((item) => {
      const categoryMatch =
        activeCategory === "All" || item.category === activeCategory;

      const readMatch =
        activeFilter === "All" ||
        (activeFilter === "Unread" && !item.read) ||
        (activeFilter === "Read" && item.read);

      return categoryMatch && readMatch;
    });
  }, [notifications, activeCategory, activeFilter]);

  function markRead(id) {
    setNotifications((current) =>
      current.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );
  }

  function markAllRead() {
    setNotifications((current) =>
      current.map((item) => ({ ...item, read: true })),
    );
  }

  function removeNotification(id) {
    setNotifications((current) => current.filter((item) => item.id !== id));
  }

  function clearRead() {
    setNotifications((current) => current.filter((item) => !item.read));
  }

  return (
    <main className="notifications-page">
      <header className="ops-module-heading">
        <div>
          <div className="ops-eyebrow">WORKSPACE ACTIVITY</div>
          <h1>Notifications</h1>
          <p>Stay informed about bookings, payments and business operations.</p>
        </div>

        <div className="notifications-header-actions">
          <button
            className="ops-secondary-button"
            onClick={markAllRead}
            disabled={!unreadCount}
          >
            Mark all as read
          </button>
          <button
            className="ops-secondary-button notifications-clear-button"
            onClick={clearRead}
            disabled={!notifications.some((item) => item.read)}
          >
            Clear read
          </button>
        </div>
      </header>

      <div className="notifications-summary">
        <article>
          <span>Total notifications</span>
          <strong>{notifications.length}</strong>
        </article>
        <article>
          <span>Unread</span>
          <strong>{unreadCount}</strong>
        </article>
        <article>
          <span>Read</span>
          <strong>{notifications.length - unreadCount}</strong>
        </article>
      </div>

      <section className="notifications-workspace">
        <aside className="notifications-sidebar">
          <span className="notifications-sidebar-title">CATEGORIES</span>

          {categories.map((category) => {
            const count =
              category === "All"
                ? notifications.length
                : notifications.filter((item) => item.category === category)
                    .length;

            return (
              <button
                key={category}
                className={`notifications-category ${activeCategory === category ? "active" : ""}`}
                onClick={() => setActiveCategory(category)}
              >
                <span>{category}</span>
                <small>{count}</small>
              </button>
            );
          })}
        </aside>

        <section className="notifications-feed">
          <div className="notifications-feed-heading">
            <div>
              <h2>Activity feed</h2>
              <p>{filtered.length} notifications shown</p>
            </div>

            <select
              value={activeFilter}
              onChange={(event) => setActiveFilter(event.target.value)}
              aria-label="Filter notifications"
            >
              <option value="All">All notifications</option>
              <option value="Unread">Unread only</option>
              <option value="Read">Read only</option>
            </select>
          </div>

          {filtered.length ? (
            <div className="notifications-list">
              {filtered.map((item) => (
                <article
                  className={`notification-card ${!item.read ? "notification-card--unread" : ""}`}
                  key={item.id}
                >
                  <span
                    className={`notification-icon notification-icon--${item.category.toLowerCase()}`}
                  >
                    {item.category === "Payments"
                      ? "$"
                      : item.category === "Bookings"
                        ? "B"
                        : item.category === "Quotes"
                          ? "Q"
                          : item.category === "Equipment"
                            ? "⚙"
                            : item.category === "Inventory"
                              ? "▤"
                              : "↗"}
                  </span>

                  <div className="notification-content">
                    <div className="notification-title-row">
                      <h3>{item.title}</h3>
                      {!item.read && (
                        <span className="notification-unread-dot" />
                      )}
                    </div>

                    <p>{item.message}</p>

                    <div className="notification-meta">
                      <span>{item.category}</span>
                      <span
                        className={`notification-priority notification-priority--${item.priority.toLowerCase()}`}
                      >
                        {item.priority} priority
                      </span>
                      <time dateTime={item.date}>{item.time}</time>
                    </div>
                  </div>

                  <div className="notification-actions">
                    {!item.read && (
                      <button onClick={() => markRead(item.id)}>
                        Mark read
                      </button>
                    )}
                    <button
                      className="notification-dismiss"
                      onClick={() => removeNotification(item.id)}
                      aria-label={`Delete ${item.title}`}
                      title="Delete notification"
                    >
                      ×
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="notifications-empty">
              <span>✓</span>
              <strong>You're all caught up</strong>
              <p>There are no notifications matching these filters.</p>
              {(activeCategory !== "All" || activeFilter !== "All") && (
                <button
                  onClick={() => {
                    setActiveCategory("All");
                    setActiveFilter("All");
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </section>
      </section>

      <p className="notifications-preview-note">
        Preview workspace: notifications are sample records held in local page
        state. Real-time alerts and notification preferences will be connected
        with the backend.
      </p>
    </main>
  );
}
