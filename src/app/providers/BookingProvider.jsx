import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiRequest } from "../../utils/apiRequest.js";
import { useDashboardNotifications } from "../../features/notifications/NotificationContext.jsx";
import { useAuth } from "./AuthProvider.jsx";

const BookingContext = createContext(null);
const READ_ROLES = ["owner", "admin", "manager", "staff"];
const MANAGE_ROLES = ["owner", "admin", "manager"];

async function fetchAllBookings() {
  const bookings = [];
  let page = 1;
  let pageCount = 1;

  while (page <= pageCount) {
    const result = await apiRequest(
      `/bookings?page=${page}&pageSize=100&sortBy=date&sortOrder=asc`,
    );
    bookings.push(...result.data.bookings);
    pageCount = result.data.pagination.pageCount;
    page += 1;
  }

  return bookings;
}

export function BookingProvider({ children }) {
  const { user } = useAuth();
  const { refresh: refreshNotifications } = useDashboardNotifications();
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [error, setError] = useState("");
  const [optionsError, setOptionsError] = useState("");
  const canManage = user?.roles?.some((role) => MANAGE_ROLES.includes(role));
  const canView = user?.roles?.some((role) => READ_ROLES.includes(role));

  const refreshBookings = useCallback(async () => {
    if (!canView) {
      setBookings([]);
      setLoading(false);
      return [];
    }

    setError("");
    try {
      const result = await fetchAllBookings();
      setBookings(result);
      return result;
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    } finally {
      setLoading(false);
    }
  }, [canView]);

  const refreshOptions = useCallback(async () => {
    if (!canManage) {
      setCustomers([]);
      setStaff([]);
      setServices([]);
      return;
    }

    setOptionsLoading(true);
    setOptionsError("");
    try {
      const [optionsResult, servicesResult] = await Promise.all([
        apiRequest("/bookings/options"),
        apiRequest("/services"),
      ]);
      setCustomers(optionsResult.data.customers || []);
      setStaff(optionsResult.data.staff || []);
      setServices(servicesResult.data.services || []);
    } catch (requestError) {
      setOptionsError(requestError.message);
      throw requestError;
    } finally {
      setOptionsLoading(false);
    }
  }, [canManage]);

  useEffect(() => {
    refreshBookings().catch(() => {});
    if (canManage) refreshOptions().catch(() => {});
  }, [refreshBookings, refreshOptions, canManage]);

  const createBooking = useCallback(
    async (payload) => {
      const result = await apiRequest("/bookings", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      await refreshBookings();
      refreshNotifications().catch((requestError) => {
        console.error("Booking notification feed refresh failed:", requestError.message);
      });
      return result.data.booking;
    },
    [refreshBookings, refreshNotifications],
  );

  const updateBooking = useCallback(
    async (id, payload) => {
      const result = await apiRequest(`/bookings/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      await refreshBookings();
      refreshNotifications().catch((requestError) => {
        console.error("Booking notification feed refresh failed:", requestError.message);
      });
      return result.data.booking;
    },
    [refreshBookings, refreshNotifications],
  );

  const updateBookingStatus = useCallback(
    async (id, status) => {
      const result = await apiRequest(
        `/bookings/${encodeURIComponent(id)}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        },
      );
      await refreshBookings();
      refreshNotifications().catch((requestError) => {
        console.error("Booking notification feed refresh failed:", requestError.message);
      });
      return result.data.booking;
    },
    [refreshBookings, refreshNotifications],
  );

  const createService = useCallback(
    async (payload) => {
      const result = await apiRequest("/services", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      await refreshOptions();
      return result.data.service;
    },
    [refreshOptions],
  );

  const value = useMemo(
    () => ({
      bookings,
      customers,
      staff,
      services,
      loading,
      optionsLoading,
      error,
      optionsError,
      canManage,
      refreshBookings,
      refreshOptions,
      createBooking,
      updateBooking,
      updateBookingStatus,
      createService,
    }),
    [
      bookings,
      customers,
      staff,
      services,
      loading,
      optionsLoading,
      error,
      optionsError,
      canManage,
      refreshBookings,
      refreshOptions,
      createBooking,
      updateBooking,
      updateBookingStatus,
      createService,
    ],
  );

  return (
    <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
  );
}

export function useBookings() {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error("useBookings must be used inside BookingProvider.");
  }
  return context;
}
