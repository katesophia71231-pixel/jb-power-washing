import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useDashboardNotifications } from "../NotificationContext.jsx";
import NotificationRecord from "./NotificationRecord.jsx";

const filters = [
  ["all", "All"],
  ["unread", "Unread"],
  ["read", "Read"],
  ["archived", "Archived"],
];

export default function NotificationCenter({ bellIcon }) {
  const {
    notifications,
    unreadCount,
    loading,
    error,
    refresh,
    runAction,
    runBulkAction,
  } = useDashboardNotifications();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [filter, setFilter] = useState("all");
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(() => new Set());
  const [confirmation, setConfirmation] = useState(null);
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const [popoverPosition, setPopoverPosition] = useState({
    top: 76,
    left: 12,
    width: 360,
  });
  const bellRef = useRef(null);
  const popoverRef = useRef(null);
  const expandedRef = useRef(null);

  const activeNotifications = useMemo(
    () => notifications.filter((item) => !item.archivedAt && !item.deletedAt),
    [notifications],
  );
  const latestNotifications = activeNotifications.slice(0, 5);
  const categories = useMemo(
    () => [...new Set(notifications.map((item) => item.category))].sort(),
    [notifications],
  );
  const visibleNotifications = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    return notifications.filter((item) => {
      const archived = Boolean(item.archivedAt);
      const matchesFolder =
        filter === "archived"
          ? archived && !item.deletedAt
          : !item.deletedAt;
      const matchesRead =
        filter === "unread"
          ? !item.isRead
          : filter === "read"
            ? item.isRead
            : true;
      const matchesCategory =
        category === "all" || item.category === category;
      const matchesSearch =
        !query ||
        `${item.title} ${item.message} ${item.category}`
          .toLocaleLowerCase()
          .includes(query);

      return matchesFolder && matchesRead && matchesCategory && matchesSearch;
    });
  }, [notifications, filter, category, search]);

  const closePanel = useCallback(
    (restoreFocus = false) => {
      setOpen(false);
      setExpanded(false);
      setConfirmation(null);
      if (restoreFocus) bellRef.current?.focus();
    },
    [],
  );

  const placePopover = useCallback(() => {
    const anchor = bellRef.current?.getBoundingClientRect();
    if (!anchor) return;

    const width = Math.min(380, window.innerWidth - 24);
    const left = Math.max(
      12,
      Math.min(anchor.right - width, window.innerWidth - width - 12),
    );
    setPopoverPosition({
      top: Math.min(anchor.bottom + 10, window.innerHeight - 160),
      left,
      width,
    });
  }, []);

  useLayoutEffect(() => {
    if (open && !expanded) placePopover();
  }, [open, expanded, placePopover]);

  useEffect(() => {
    if (!open) return undefined;

    function handlePointerDown(event) {
      if (
        !bellRef.current?.contains(event.target) &&
        !popoverRef.current?.contains(event.target) &&
        !expandedRef.current?.contains(event.target)
      ) {
        closePanel();
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") closePanel(true);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", placePopover);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", placePopover);
    };
  }, [open, closePanel, placePopover]);

  useEffect(() => {
    if (open) {
      (expanded ? expandedRef.current : popoverRef.current)?.focus();
    }
  }, [open, expanded]);

  useEffect(() => {
    setSelected(new Set());
  }, [filter, category, search]);

  function toggleOpen() {
    if (open) {
      closePanel();
      return;
    }

    setActionError("");
    setOpen(true);
    refresh().catch((requestError) => setActionError(requestError.message));
  }

  async function act(id, action) {
    setBusy(true);
    setActionError("");

    try {
      await runAction(id, action);
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function runBulk(action, ids) {
    setBusy(true);
    setActionError("");

    try {
      await runBulkAction(action, ids);
      setSelected(new Set());
      setConfirmation(null);
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function toggleSelected(id, checked) {
    setSelected((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function selectVisible(checked) {
    setSelected((current) => {
      const next = new Set(current);
      visibleNotifications.forEach((item) => {
        if (checked) next.add(item.id);
        else next.delete(item.id);
      });
      return next;
    });
  }

  const allVisibleSelected =
    visibleNotifications.length > 0 &&
    visibleNotifications.every((item) => selected.has(item.id));
  const hasArchivedSelection = notifications.some(
    (item) => selected.has(item.id) && item.archivedAt,
  );

  async function confirmBulkAction() {
    if (!confirmation) return;
    await runBulk(confirmation.action, confirmation.ids);
  }

  function openExpanded() {
    setFilter("all");
    setCategory("all");
    setSearch("");
    setExpanded(true);
  }

  const preview = open && !expanded && (
    <section
      className="notification-popover"
      id="notification-center-popover"
      ref={popoverRef}
      role="dialog"
      aria-modal="false"
      aria-label="Recent notifications"
      tabIndex={-1}
      style={popoverPosition}
    >
      <header className="notification-popover-header">
        <div>
          <span className="notification-eyebrow">WORKSPACE ACTIVITY</span>
          <h2>Notifications</h2>
          <p>
            {unreadCount
              ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
              : "You’re all caught up"}
          </p>
        </div>
        <button
          type="button"
          className="notification-icon-button"
          onClick={openExpanded}
          aria-label="Expand notification panel"
          title="Expand notification panel"
        >
          ↗
        </button>
      </header>

      {(actionError || error) && (
        <div className="notification-error" role="alert">
          <span>{actionError || error}</span>
          <button
            type="button"
            onClick={() =>
              refresh().catch((requestError) =>
                setActionError(requestError.message),
              )
            }
          >
            Retry
          </button>
        </div>
      )}

      {loading && !notifications.length ? (
        <div className="notification-center-empty" role="status">
          Loading notifications…
        </div>
      ) : latestNotifications.length ? (
        <div className="notification-popover-list">
          {latestNotifications.map((item) => (
            <NotificationRecord key={item.id} notification={item} compact>
              <button
                type="button"
                disabled={busy}
                onClick={() => act(item.id, item.isRead ? "markUnread" : "markRead")}
                aria-label={item.isRead ? "Mark as unread" : "Mark as read"}
              >
                {item.isRead ? "Unread" : "Mark read"}
              </button>
            </NotificationRecord>
          ))}
        </div>
      ) : (
        <div className="notification-center-empty">
          <span aria-hidden="true">✓</span>
          <strong>No new notifications</strong>
          <p>New workspace activity will appear here.</p>
        </div>
      )}

      <footer className="notification-popover-footer">
        <button type="button" onClick={openExpanded}>
          Open full notification center
        </button>
      </footer>
    </section>
  );

  const expandedPanel = open && expanded && (
    <div className="notification-expanded-shell">
      <section
        className="notification-expanded-panel"
        id="notification-center-dialog"
        ref={expandedRef}
        role="dialog"
        aria-modal="false"
        aria-labelledby="notification-center-title"
        tabIndex={-1}
      >
        <header className="notification-expanded-header">
          <div>
            <span className="notification-eyebrow">WORKSPACE ACTIVITY</span>
            <h2 id="notification-center-title">Notification center</h2>
            <p>Keep track of important updates across your workspace.</p>
          </div>
          <div className="notification-expanded-header-actions">
            <button
              type="button"
              className="notification-mark-all"
              disabled={!unreadCount || busy}
              onClick={() => runBulk("markRead", activeNotifications.filter((item) => !item.isRead).map((item) => item.id))}
            >
              Mark all as read
            </button>
            <button
              type="button"
              className="notification-icon-button"
              onClick={() => setExpanded(false)}
              aria-label="Minimize notification panel"
              title="Minimize"
            >
              −
            </button>
            <button
              type="button"
              className="notification-icon-button"
              onClick={() => closePanel(true)}
              aria-label="Close notification panel"
              title="Close"
            >
              ×
            </button>
          </div>
        </header>

        <div className="notification-center-controls">
          <label className="notification-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search notifications"
              aria-label="Search notifications"
            />
          </label>
          <label className="notification-category-filter">
            <span>Category</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">All categories</option>
              {categories.map((item) => (
                <option value={item} key={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>

        <nav className="notification-filter-tabs" aria-label="Notification status">
          {filters.map(([id, label]) => {
            const count =
              id === "all"
                ? notifications.filter((item) => !item.deletedAt).length
                : id === "archived"
                  ? notifications.filter(
                      (item) => item.archivedAt && !item.deletedAt,
                    ).length
                  : notifications
                      .filter((item) => !item.deletedAt)
                      .filter((item) =>
                        id === "unread" ? !item.isRead : item.isRead,
                      ).length;

            return (
              <button
                type="button"
                key={id}
                className={filter === id ? "is-active" : ""}
                aria-pressed={filter === id}
                onClick={() => setFilter(id)}
              >
                {label}
                <span>{count}</span>
              </button>
            );
          })}
          <label className="notification-select-visible">
            <input
              type="checkbox"
              checked={allVisibleSelected}
              onChange={(event) => selectVisible(event.target.checked)}
              aria-label="Select all visible notifications"
            />
            Select visible
          </label>
        </nav>

        {selected.size > 0 && (
          <div className="notification-bulk-toolbar" aria-live="polite">
            <strong>{selected.size} selected</strong>
            <button type="button" disabled={busy} onClick={() => runBulk("markRead", [...selected])}>
              Mark read
            </button>
            <button type="button" disabled={busy} onClick={() => runBulk("markUnread", [...selected])}>
              Mark unread
            </button>
            {hasArchivedSelection && (
              <button type="button" disabled={busy} onClick={() => runBulk("unarchive", [...selected])}>
                Restore to inbox
              </button>
            )}
            {filter !== "archived" && (
              <button type="button" disabled={busy} onClick={() => runBulk("archive", [...selected])}>
                Archive
              </button>
            )}
            <button
              type="button"
              className="is-danger"
              disabled={busy}
              onClick={() =>
                setConfirmation({
                  action: "trash",
                  ids: [...selected],
                  title: "Move notifications to the Recycle Bin?",
                  message: `${selected.size} notification${selected.size === 1 ? "" : "s"} will be moved to the Recycle Bin. You can restore them later.`,
                })
              }
            >
              Move to Recycle Bin
            </button>
          </div>
        )}

        {(actionError || error) && (
          <div className="notification-error" role="alert">
            <span>{actionError || error}</span>
            <button
              type="button"
              onClick={() =>
                refresh().catch((requestError) =>
                  setActionError(requestError.message),
                )
              }
            >
              Retry
            </button>
          </div>
        )}

        {confirmation && (
          <div className="notification-confirmation" role="alertdialog" aria-modal="false" aria-labelledby="notification-confirm-title">
            <div>
              <h3 id="notification-confirm-title">{confirmation.title}</h3>
              <p>{confirmation.message}</p>
            </div>
            <div>
              <button type="button" disabled={busy} onClick={() => setConfirmation(null)}>
                Cancel
              </button>
              <button type="button" className="is-danger" disabled={busy} onClick={confirmBulkAction}>
                {busy ? "Working…" : "Move to Recycle Bin"}
              </button>
            </div>
          </div>
        )}

        <div className="notification-center-list" aria-live="polite" aria-busy={loading}>
          {visibleNotifications.length ? (
            visibleNotifications.map((item) => (
              <NotificationRecord
                key={item.id}
                notification={item}
                selected={selected.has(item.id)}
                onSelect={(checked) => toggleSelected(item.id, checked)}
              >
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => act(item.id, item.isRead ? "markUnread" : "markRead")}
                  aria-label={item.isRead ? "Mark as unread" : "Mark as read"}
                >
                  {item.isRead ? "Mark unread" : "Mark read"}
                </button>
                {item.archivedAt ? (
                  <button type="button" disabled={busy} onClick={() => act(item.id, "unarchive")}>
                    Restore
                  </button>
                ) : (
                  <button type="button" disabled={busy} onClick={() => act(item.id, "archive")}>
                    Archive
                  </button>
                )}
                <button
                  type="button"
                  className="is-danger"
                  disabled={busy}
                  onClick={() => act(item.id, "trash")}
                  aria-label={`Move ${item.title} to the Recycle Bin`}
                >
                  Delete
                </button>
              </NotificationRecord>
            ))
          ) : (
            <div className="notification-center-empty">
              <span aria-hidden="true">⌕</span>
              <strong>No notifications match</strong>
              <p>Try a different search or status filter.</p>
              {(filter !== "all" || category !== "all" || search) && (
                <button
                  type="button"
                  onClick={() => {
                    setFilter("all");
                    setCategory("all");
                    setSearch("");
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );

  return (
    <>
      <div className="notification-center-anchor">
        <button
          className="dashboard-topbar-icon notification-bell-button"
          type="button"
          aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={
            open
              ? expanded
                ? "notification-center-dialog"
                : "notification-center-popover"
              : undefined
          }
          title="Notifications"
          onClick={toggleOpen}
          ref={bellRef}
        >
          {bellIcon}
          {unreadCount > 0 && (
            <span className="notification-bell-count" aria-hidden="true">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
      </div>
      {typeof document !== "undefined" &&
        createPortal(
          <>
            {preview}
            {expandedPanel}
          </>,
          document.body,
        )}
    </>
  );
}
