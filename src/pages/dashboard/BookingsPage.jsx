import { useEffect, useMemo, useState } from "react";
import { useBookings } from "../../app/providers/BookingProvider.jsx";
import BookingDetailsPanel from "../../features/bookings/components/BookingDetailsPanel.jsx";
import BookingFormModal from "../../features/bookings/components/BookingFormModal.jsx";

const PAGE_SIZE = 25;
const statuses = [
  ["all", "All statuses"],
  ["pending", "Pending"],
  ["confirmed", "Confirmed"],
  ["in_progress", "In progress"],
  ["completed", "Completed"],
  ["cancelled", "Cancelled"],
];

const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const dateLabel = (value) => {
  if (!value) return "Not set";
  return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const timeLabel = (value) => {
  if (!value) return "Not set";
  const [hours, minutes] = value.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
};

const statusClass = (status) =>
  `booking-status booking-status--${status.replaceAll("_", "-")}`;

export default function BookingsPage() {
  const {
    bookings,
    loading,
    error,
    canManage,
    refreshBookings,
    refreshOptions,
  } = useBookings();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("asc");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [refreshError, setRefreshError] = useState("");

  const filteredBookings = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return bookings
      .filter((booking) => {
        const matchesSearch =
          !query ||
          [
            booking.bookingNumber,
            booking.customer,
            booking.email,
            booking.phone,
            booking.service,
            booking.address,
            booking.assignedStaff,
          ].some((value) => String(value || "").toLocaleLowerCase().includes(query));
        return (
          matchesSearch &&
          (statusFilter === "all" || booking.statusValue === statusFilter) &&
          (!dateFilter || booking.date === dateFilter)
        );
      })
      .sort((first, second) => {
        const fields = {
          date: `${first.date} ${first.time}`.localeCompare(`${second.date} ${second.time}`),
          customer: first.customer.localeCompare(second.customer),
          status: first.status.localeCompare(second.status),
          value: first.price - second.price,
        };
        return fields[sortBy] * (sortOrder === "asc" ? 1 : -1);
      });
  }, [bookings, search, statusFilter, dateFilter, sortBy, sortOrder]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, dateFilter, sortBy, sortOrder]);

  const stats = useMemo(() => {
    const todayDate = new Date();
    const today = `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, "0")}-${String(todayDate.getDate()).padStart(2, "0")}`;
    return {
      total: bookings.length,
      today: bookings.filter((booking) => booking.date === today && booking.statusValue !== "cancelled").length,
      upcoming: bookings.filter((booking) => booking.date >= today && ["pending", "confirmed"].includes(booking.statusValue)).length,
      completed: bookings.filter((booking) => booking.statusValue === "completed").length,
    };
  }, [bookings]);

  const pageCount = Math.max(1, Math.ceil(filteredBookings.length / PAGE_SIZE));
  const visibleBookings = filteredBookings.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const selected = bookings.find((booking) => booking.id === selectedId);
  const editing = bookings.find((booking) => booking.id === editingId);

  function openCreate() {
    setEditingId(null);
    setRefreshError("");
    setModalOpen(true);
    refreshOptions().catch((requestError) => setRefreshError(requestError.message));
  }

  function openEdit(booking) {
    setSelectedId(null);
    setEditingId(booking.id);
    setModalOpen(true);
    refreshOptions().catch((requestError) => setRefreshError(requestError.message));
  }

  async function handleRefresh() {
    setRefreshError("");
    try {
      await refreshBookings();
    } catch (requestError) {
      setRefreshError(requestError.message);
    }
  }

  function onSaved(booking) {
    setModalOpen(false);
    setEditingId(null);
    setSelectedId(booking.id);
  }

  return (
    <div className="bookings-page">
      <header className="bookings-heading">
        <div>
          <span className="bookings-eyebrow">OPERATIONS</span>
          <h1>Bookings</h1>
          <p>Manage appointments, customer jobs and service schedules.</p>
        </div>
        {canManage && (
          <button className="booking-primary-button" type="button" onClick={openCreate}>
            <span aria-hidden="true">+</span> New booking
          </button>
        )}
      </header>

      <div className="booking-stats">
        <div className="booking-stat-card"><span>Total bookings</span><strong>{stats.total}</strong><small>All recorded jobs</small></div>
        <div className="booking-stat-card"><span>Today's jobs</span><strong>{stats.today}</strong><small>Scheduled for today</small></div>
        <div className="booking-stat-card"><span>Upcoming</span><strong>{stats.upcoming}</strong><small>Pending or confirmed</small></div>
        <div className="booking-stat-card"><span>Completed</span><strong>{stats.completed}</strong><small>Successfully completed</small></div>
      </div>

      <section className="booking-directory">
        <div className="booking-directory-heading">
          <div><h2>Booking register</h2><p>Search, filter and manage service appointments.</p></div>
          <span className="booking-result-count">{filteredBookings.length} results</span>
        </div>
        <div className="booking-toolbar">
          <label className="booking-search">
            <span aria-hidden="true">⌕</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search booking, customer, service or staff..." aria-label="Search bookings" />
          </label>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">
            {statuses.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select>
          <input type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} aria-label="Filter by scheduled date" />
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort bookings">
            <option value="date">Scheduled date</option>
            <option value="customer">Customer</option>
            <option value="status">Status</option>
            <option value="value">Booking value</option>
          </select>
          <button type="button" className="booking-clear-button" onClick={() => setSortOrder((current) => current === "asc" ? "desc" : "asc")} aria-label={`Sort ${sortOrder === "asc" ? "descending" : "ascending"}`}>
            {sortOrder === "asc" ? "Ascending ↑" : "Descending ↓"}
          </button>
          {(dateFilter || statusFilter !== "all" || search) && (
            <button type="button" className="booking-clear-button" onClick={() => { setSearch(""); setStatusFilter("all"); setDateFilter(""); }}>
              Clear filters
            </button>
          )}
        </div>

        {(error || refreshError) && (
          <div className="booking-page-error" role="alert">
            <span>{refreshError || error}</span>
            <button type="button" onClick={handleRefresh}>Retry</button>
          </div>
        )}

        <div className="booking-table-wrap" aria-busy={loading}>
          <table className="booking-table">
            <thead>
              <tr><th>Booking</th><th>Customer</th><th>Service</th><th>Scheduled</th><th>Assigned staff</th><th>Price</th><th>Status</th><th /></tr>
            </thead>
            <tbody>
              {visibleBookings.map((booking) => (
                <tr key={booking.id}>
                  <td><button type="button" className="booking-id-button" onClick={() => setSelectedId(booking.id)}>{booking.bookingNumber}</button></td>
                  <td><strong className="booking-customer-name">{booking.customer}</strong><small>{booking.phone || booking.email}</small></td>
                  <td>{booking.service}</td>
                  <td><strong>{dateLabel(booking.date)}</strong><small>{timeLabel(booking.time)} – {timeLabel(booking.endTime)}</small></td>
                  <td>{booking.assignedStaff || "Unassigned"}</td>
                  <td className="booking-price">{money(booking.price)}</td>
                  <td><span className={statusClass(booking.statusValue)}>{booking.status}</span></td>
                  <td><button type="button" className="booking-view-button" onClick={() => setSelectedId(booking.id)}>View</button></td>
                </tr>
              ))}
            </tbody>
          </table>

          {loading && <div className="booking-empty-state" role="status"><h3>Loading bookings…</h3></div>}
          {!loading && !visibleBookings.length && (
            <div className="booking-empty-state">
              <span aria-hidden="true">▤</span>
              <h3>{bookings.length ? "No bookings match these filters" : "No bookings yet"}</h3>
              <p>{bookings.length ? "Try a different search or filter." : "Create a booking to start your schedule."}</p>
              {canManage && <button className="booking-primary-button" onClick={openCreate}>Create booking</button>}
            </div>
          )}
        </div>

        {!loading && filteredBookings.length > PAGE_SIZE && (
          <div className="booking-pagination" aria-label="Booking pages">
            <span>Page {page} of {pageCount}</span>
            <div>
              <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
              <button type="button" disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)}>Next</button>
            </div>
          </div>
        )}
      </section>

      {modalOpen && canManage && (
        <BookingFormModal
          booking={editing}
          onClose={() => { setModalOpen(false); setEditingId(null); }}
          onSaved={onSaved}
        />
      )}
      {selected && (
        <BookingDetailsPanel
          booking={selected}
          onClose={() => setSelectedId(null)}
          onEdit={() => openEdit(selected)}
        />
      )}
    </div>
  );
}
