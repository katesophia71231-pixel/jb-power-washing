import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  emptyNotificationTrash,
  fetchNotifications,
  permanentlyDeleteNotification,
  performNotificationAction,
  updateNotificationsInBulk,
} from "./services/notificationApi.js";

const NotificationContext = createContext(null);

export function DashboardNotificationsProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async ({ showLoading = false } = {}) => {
    if (showLoading) setLoading(true);
    setError("");

    try {
      const result = await fetchNotifications({ folder: "all" });
      setNotifications(result.data.notifications);
      setUnreadCount(result.data.unreadCount);
      return result.data;
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh({ showLoading: true }).catch((requestError) => {
      setError(requestError.message);
    });
  }, [refresh]);

  const runAction = useCallback(
    async (id, action) => {
      setError("");
      const result = await performNotificationAction(id, action);
      await refresh();
      return result.data.notification;
    },
    [refresh],
  );

  const runBulkAction = useCallback(
    async (action, ids) => {
      setError("");
      let result;
      try {
        result = await updateNotificationsInBulk(action, ids);
      } finally {
        await refresh();
      }
      return result.data;
    },
    [refresh],
  );

  const permanentlyDelete = useCallback(
    async (id) => {
      setError("");
      await permanentlyDeleteNotification(id);
      await refresh();
    },
    [refresh],
  );

  const emptyTrash = useCallback(async () => {
    setError("");
    const result = await emptyNotificationTrash();
    await refresh();
    return result.data;
  }, [refresh]);

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      loading,
      error,
      refresh,
      runAction,
      runBulkAction,
      permanentlyDelete,
      emptyTrash,
      setError,
    }),
    [
      notifications,
      unreadCount,
      loading,
      error,
      refresh,
      runAction,
      runBulkAction,
      permanentlyDelete,
      emptyTrash,
    ],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useDashboardNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useDashboardNotifications must be used within DashboardNotificationsProvider.",
    );
  }
  return context;
}
