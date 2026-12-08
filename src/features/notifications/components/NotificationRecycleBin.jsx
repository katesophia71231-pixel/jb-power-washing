import { useCallback, useEffect, useMemo, useState } from "react";
import { useDashboardNotifications } from "../NotificationContext.jsx";
import { fetchNotifications } from "../services/notificationApi.js";
import NotificationRecord from "./NotificationRecord.jsx";

export default function NotificationRecycleBin() {
  const {
    runAction,
    runBulkAction,
    permanentlyDelete,
    emptyTrash,
  } = useDashboardNotifications();
  const [notifications, setNotifications] = useState([]);
  const [search, setSearch] = useState("");
  const [readFilter, setReadFilter] = useState("all");
  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState(() => new Set());
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState(null);

  const loadTrash = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await fetchNotifications({ folder: "trash" });
      setNotifications(result.data.notifications);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTrash();
  }, [loadTrash]);

  const categories = useMemo(
    () => [...new Set(notifications.map((item) => item.category))].sort(),
    [notifications],
  );
  const visibleNotifications = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    return notifications.filter((item) => {
      const matchesSearch =
        !query ||
        `${item.title} ${item.message} ${item.category}`
          .toLocaleLowerCase()
          .includes(query);
      const matchesRead =
        readFilter === "all" ||
        (readFilter === "read" && item.isRead) ||
        (readFilter === "unread" && !item.isRead);

      return (
        matchesSearch &&
        matchesRead &&
        (category === "all" || item.category === category)
      );
    });
  }, [notifications, search, readFilter, category]);

  useEffect(() => {
    setSelected(new Set());
  }, [search, readFilter, category]);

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

  async function act(id, action) {
    setBusy(true);
    setError("");

    try {
      if (action === "permanentlyDelete") {
        await permanentlyDelete(id);
        setNotifications((current) => current.filter((item) => item.id !== id));
      } else {
        const updated = await runAction(id, action);
        if (action === "restore") {
          setNotifications((current) =>
            current.filter((item) => item.id !== id),
          );
        } else {
          setNotifications((current) =>
            current.map((item) => (item.id === id ? updated : item)),
          );
        }
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function runBulk(action, ids) {
    setBusy(true);
    setError("");

    try {
      await runBulkAction(action, ids);
      setSelected(new Set());
      setConfirmation(null);
      await loadTrash();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function confirmAction() {
    if (!confirmation) return;
    const current = confirmation;
    setBusy(true);
    setError("");

    try {
      if (current.action === "empty") {
        await emptyTrash();
        setNotifications([]);
      } else if (current.action === "permanentlyDeleteOne") {
        await permanentlyDelete(current.id);
        setNotifications((items) =>
          items.filter((item) => item.id !== current.id),
        );
      } else {
        await runBulkAction("permanentlyDelete", current.ids);
        setSelected(new Set());
        await loadTrash();
      }
      setConfirmation(null);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function askPermanentDelete(item) {
    setConfirmation({
      action: "permanentlyDeleteOne",
      id: item.id,
      title: "Permanently delete this notification?",
      message: "This action cannot be undone.",
      confirmLabel: "Delete permanently",
    });
  }

  return (
    <section className="settings-panel recycle-bin-panel">
      <header className="recycle-bin-header">
        <div>
          <span className="recycle-bin-eyebrow">NOTIFICATION STORAGE</span>
          <h2>Recycle Bin</h2>
          <p>
            Deleted notifications stay here until you restore or permanently
            remove them.
          </p>
        </div>
        <button
          type="button"
          className="ops-danger-button"
          disabled={!notifications.length || busy}
          onClick={() =>
            setConfirmation({
              action: "empty",
              title: "Empty the Recycle Bin?",
              message: `Permanently delete all ${notifications.length} notification${notifications.length === 1 ? "" : "s"} in the Recycle Bin? This cannot be undone.`,
              confirmLabel: "Empty Recycle Bin",
            })
          }
        >
          Empty bin
        </button>
      </header>

      <div className="recycle-bin-controls">
        <label className="notification-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search deleted notifications"
            aria-label="Search deleted notifications"
          />
        </label>
        <label>
          <span className="visually-hidden">Read status</span>
          <select
            value={readFilter}
            onChange={(event) => setReadFilter(event.target.value)}
            aria-label="Filter deleted notifications by read status"
          >
            <option value="all">All statuses</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
          </select>
        </label>
        <label>
          <span className="visually-hidden">Category</span>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter deleted notifications by category"
          >
            <option value="all">All categories</option>
            {categories.map((item) => (
              <option value={item} key={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="notification-select-visible">
          <input
            type="checkbox"
            checked={allVisibleSelected}
            onChange={(event) => selectVisible(event.target.checked)}
            aria-label="Select all visible deleted notifications"
          />
          Select visible
        </label>
      </div>

      {selected.size > 0 && (
        <div className="notification-bulk-toolbar recycle-bin-bulk-toolbar">
          <strong>{selected.size} selected</strong>
          <button type="button" disabled={busy} onClick={() => runBulk("restore", [...selected])}>
            Restore selected
          </button>
          <button
            type="button"
            className="is-danger"
            disabled={busy}
            onClick={() =>
              setConfirmation({
                action: "permanentlyDeleteMany",
                ids: [...selected],
                title: "Permanently delete selected notifications?",
                message: `${selected.size} notification${selected.size === 1 ? "" : "s"} will be removed permanently. This cannot be undone.`,
                confirmLabel: "Delete permanently",
              })
            }
          >
            Delete permanently
          </button>
        </div>
      )}

      {error && (
        <div className="notification-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={loadTrash}>
            Retry
          </button>
        </div>
      )}

      {confirmation && (
        <div className="notification-confirmation" role="alertdialog" aria-modal="false" aria-labelledby="recycle-confirm-title">
          <div>
            <h3 id="recycle-confirm-title">{confirmation.title}</h3>
            <p>{confirmation.message}</p>
          </div>
          <div>
            <button type="button" disabled={busy} onClick={() => setConfirmation(null)}>
              Cancel
            </button>
            <button type="button" className="is-danger" disabled={busy} onClick={confirmAction}>
              {busy ? "Working…" : confirmation.confirmLabel}
            </button>
          </div>
        </div>
      )}

      <div className="recycle-bin-list" aria-live="polite" aria-busy={loading}>
        {loading ? (
          <div className="notification-center-empty" role="status">
            Loading deleted notifications…
          </div>
        ) : visibleNotifications.length ? (
          visibleNotifications.map((item) => (
            <NotificationRecord
              key={item.id}
              notification={item}
              deletedAt={item.deletedAt}
              selected={selected.has(item.id)}
              onSelect={(checked) => toggleSelected(item.id, checked)}
            >
              <button type="button" disabled={busy} onClick={() => act(item.id, "restore")}>
                Restore
              </button>
              <button
                type="button"
                className="is-danger"
                disabled={busy}
                onClick={() => askPermanentDelete(item)}
              >
                Delete permanently
              </button>
            </NotificationRecord>
          ))
        ) : (
          <div className="notification-center-empty">
            <span aria-hidden="true">✓</span>
            <strong>
              {notifications.length ? "No deleted notifications match" : "Your Recycle Bin is empty"}
            </strong>
            <p>
              {notifications.length
                ? "Try a different search or filter."
                : "Notifications you delete will be kept here until permanently removed."}
            </p>
            {notifications.length > 0 && (search || readFilter !== "all" || category !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setReadFilter("all");
                  setCategory("all");
                }}
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
