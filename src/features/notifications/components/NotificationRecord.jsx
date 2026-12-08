export function formatNotificationDate(value) {
  if (!value) return "Unknown date";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown date";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function NotificationRecord({
  notification,
  compact = false,
  deletedAt,
  selected = false,
  onSelect,
  children,
}) {
  const state = deletedAt
    ? "deleted"
    : notification.archivedAt
      ? "archived"
      : notification.isRead
        ? "read"
        : "unread";

  return (
    <article
      className={`notification-record notification-record--${state}${compact ? " is-compact" : ""}`}
    >
      {onSelect && (
        <input
          className="notification-record-select"
          type="checkbox"
          checked={selected}
          onChange={(event) => onSelect(event.target.checked)}
          aria-label={`Select ${notification.title}`}
        />
      )}
      <span className={`notification-record-icon type-${notification.type}`}>
        {notification.category.slice(0, 1).toUpperCase()}
      </span>
      <div className="notification-record-body">
        <div className="notification-record-title">
          <h3>{notification.title}</h3>
          <span className="notification-record-status">
            {state === "unread" ? "Unread" : state === "read" ? "Read" : state}
          </span>
        </div>
        <p>{notification.message}</p>
        <div className="notification-record-meta">
          <span className="notification-category">{notification.category}</span>
          <span className={`notification-type type-${notification.type}`}>
            {notification.type}
          </span>
          {notification.priority !== "normal" && (
            <span className={`notification-priority priority-${notification.priority}`}>
              {notification.priority} priority
            </span>
          )}
          <time dateTime={notification.createdAt}>
            {formatNotificationDate(notification.createdAt)}
          </time>
          {deletedAt && (
            <span className="notification-deleted-at">
              Deleted {formatNotificationDate(deletedAt)}
            </span>
          )}
        </div>
      </div>
      {children && <div className="notification-record-actions">{children}</div>}
    </article>
  );
}
