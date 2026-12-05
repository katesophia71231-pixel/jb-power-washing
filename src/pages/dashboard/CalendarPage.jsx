import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useBookings } from "../../app/providers/BookingProvider.jsx";

const statusClass = (status) =>
  `booking-status booking-status--${status.toLowerCase().replaceAll(" ", "-")}`;

const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const dateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const startOfWeek = (date) => {
  const result = new Date(date);
  result.setDate(result.getDate() - result.getDay());
  result.setHours(0, 0, 0, 0);
  return result;
};

const addDays = (date, amount) => {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
};

const formatTime = (value) => {
  if (!value) return "";
  const [hours, minutes] = value.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
};

export default function CalendarPage() {
  const { bookings } = useBookings();
  const [view, setView] = useState("week");
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const today = dateKey(new Date());

  const visibleBookings = useMemo(
    () =>
      bookings.filter(
        (booking) =>
          booking.status !== "Cancelled" &&
          (statusFilter === "All" || booking.status === statusFilter),
      ),
    [bookings, statusFilter],
  );

  const weekStart = startOfWeek(currentDate);
  const weekDays = Array.from({ length: 7 }, (_, index) =>
    addDays(weekStart, index),
  );

  const monthStart = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1,
  );
  const monthEnd = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0,
  );
  const monthGridStart = startOfWeek(monthStart);
  const monthGridDays = Array.from({ length: 42 }, (_, index) =>
    addDays(monthGridStart, index),
  );

  const selectedDayBookings = visibleBookings
    .filter((booking) => booking.date === dateKey(currentDate))
    .sort((a, b) => a.time.localeCompare(b.time));

  const monthBookings = visibleBookings.filter((booking) => {
    const date = new Date(`${booking.date}T12:00:00`);
    return (
      date.getMonth() === currentDate.getMonth() &&
      date.getFullYear() === currentDate.getFullYear()
    );
  });

  const weekBookings = visibleBookings.filter((booking) =>
    weekDays.some((day) => dateKey(day) === booking.date),
  );

  const changePeriod = (direction) => {
    setCurrentDate((current) => {
      const next = new Date(current);

      if (view === "month") {
        next.setMonth(next.getMonth() + direction);
      } else if (view === "week") {
        next.setDate(next.getDate() + direction * 7);
      } else {
        next.setDate(next.getDate() + direction);
      }

      return next;
    });
  };

  const heading = () => {
    if (view === "month") {
      return currentDate.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      });
    }

    if (view === "day") {
      return currentDate.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    }

    const end = addDays(weekStart, 6);
    const firstLabel = weekStart.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    const lastLabel = end.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    return `${firstLabel} – ${lastLabel}`;
  };

  const bookingsForDay = (day) =>
    visibleBookings
      .filter((booking) => booking.date === dateKey(day))
      .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div className="calendar-page">
      <div className="calendar-heading">
        <div>
          <span className="bookings-eyebrow">OPERATIONS</span>
          <h1>Scheduling calendar</h1>
          <p>See your appointments and keep your work schedule organised.</p>
        </div>

        <Link className="calendar-bookings-link" to="/dashboard/bookings">
          Manage bookings
        </Link>
      </div>

      <div className="calendar-summary">
        <div className="calendar-summary-card">
          <span>Visible appointments</span>
          <strong>
            {view === "month"
              ? monthBookings.length
              : view === "week"
                ? weekBookings.length
                : selectedDayBookings.length}
          </strong>
        </div>
        <div className="calendar-summary-card">
          <span>Scheduled / confirmed</span>
          <strong>
            {
              visibleBookings.filter((booking) =>
                ["Scheduled", "Confirmed"].includes(booking.status),
              ).length
            }
          </strong>
        </div>
        <div className="calendar-summary-card">
          <span>In progress</span>
          <strong>
            {
              visibleBookings.filter(
                (booking) => booking.status === "In Progress",
              ).length
            }
          </strong>
        </div>
      </div>

      <section className="calendar-board">
        <div className="calendar-toolbar">
          <div className="calendar-navigation">
            <button
              onClick={() => changePeriod(-1)}
              aria-label="Previous period"
            >
              ‹
            </button>
            <button onClick={() => setCurrentDate(new Date())}>Today</button>
            <button onClick={() => changePeriod(1)} aria-label="Next period">
              ›
            </button>
            <h2>{heading()}</h2>
          </div>

          <div className="calendar-controls">
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter calendar by status"
            >
              {[
                "All",
                "Scheduled",
                "Confirmed",
                "In Progress",
                "Completed",
              ].map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>

            <div className="calendar-view-switch">
              {["day", "week", "month"].map((item) => (
                <button
                  key={item}
                  className={view === item ? "active" : ""}
                  onClick={() => setView(item)}
                >
                  {item[0].toUpperCase() + item.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {view === "week" && (
          <div className="calendar-week-grid">
            {weekDays.map((day) => {
              const key = dateKey(day);
              const dayBookings = bookingsForDay(day);

              return (
                <div className="calendar-day-column" key={key}>
                  <button
                    className={`calendar-day-heading ${key === today ? "is-today" : ""}`}
                    onClick={() => {
                      setCurrentDate(day);
                      setView("day");
                    }}
                  >
                    <span>
                      {day.toLocaleDateString("en-US", { weekday: "short" })}
                    </span>
                    <strong>{day.getDate()}</strong>
                  </button>

                  <div className="calendar-day-events">
                    {dayBookings.length === 0 && (
                      <span className="calendar-no-events">No jobs</span>
                    )}

                    {dayBookings.map((booking) => (
                      <button
                        className="calendar-event"
                        key={booking.id}
                        onClick={() => setSelected(booking)}
                      >
                        <strong>{formatTime(booking.time)}</strong>
                        <span>{booking.customer}</span>
                        <small>{booking.service}</small>
                        <span className={statusClass(booking.status)}>
                          {booking.status}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {view === "month" && (
          <div className="calendar-month-grid">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div className="calendar-weekday-label" key={day}>
                {day}
              </div>
            ))}

            {monthGridDays.map((day) => {
              const key = dateKey(day);
              const dayBookings = bookingsForDay(day);
              const inMonth = day.getMonth() === currentDate.getMonth();

              return (
                <button
                  className={`calendar-month-cell ${!inMonth ? "outside-month" : ""} ${key === today ? "is-today" : ""}`}
                  key={key}
                  onClick={() => {
                    setCurrentDate(day);
                    setView("day");
                  }}
                >
                  <span className="calendar-month-date">{day.getDate()}</span>
                  {dayBookings.slice(0, 3).map((booking) => (
                    <span
                      className={`calendar-month-event calendar-month-event--${booking.status.toLowerCase().replaceAll(" ", "-")}`}
                      key={booking.id}
                    >
                      {formatTime(booking.time)} · {booking.customer}
                    </span>
                  ))}
                  {dayBookings.length > 3 && (
                    <small>+{dayBookings.length - 3} more</small>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {view === "day" && (
          <div className="calendar-day-view">
            <div className="calendar-day-view-heading">
              <span>
                {currentDate.toLocaleDateString("en-US", { weekday: "long" })}
              </span>
              <strong>
                {currentDate.toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                })}
              </strong>
            </div>

            {selectedDayBookings.length === 0 ? (
              <div className="calendar-empty">
                <h3>No appointments for this day</h3>
                <p>There are no active bookings scheduled for this date.</p>
              </div>
            ) : (
              selectedDayBookings.map((booking) => (
                <button
                  className="calendar-day-appointment"
                  key={booking.id}
                  onClick={() => setSelected(booking)}
                >
                  <div className="calendar-appointment-time">
                    <strong>{formatTime(booking.time)}</strong>
                    <span>{booking.duration} min</span>
                  </div>
                  <div className="calendar-appointment-info">
                    <strong>{booking.customer}</strong>
                    <span>{booking.service}</span>
                    <small>{booking.address}</small>
                  </div>
                  <div className="calendar-appointment-meta">
                    <strong>{money(booking.price)}</strong>
                    <span className={statusClass(booking.status)}>
                      {booking.status}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        )}

        <div className="calendar-legend">
          {[
            ["Scheduled", "scheduled"],
            ["Confirmed", "confirmed"],
            ["In Progress", "in-progress"],
            ["Completed", "completed"],
          ].map(([label, className]) => (
            <span key={label}>
              <i
                className={`calendar-legend-dot calendar-legend-dot--${className}`}
              />
              {label}
            </span>
          ))}
          <span className="calendar-cancelled-note">
            Cancelled bookings are hidden from the calendar.
          </span>
        </div>
      </section>

      {selected && (
        <div
          className="calendar-detail-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <aside className="calendar-detail-panel">
            <div className="calendar-detail-heading">
              <div>
                <span className="bookings-eyebrow">APPOINTMENT</span>
                <h2>{selected.id}</h2>
              </div>
              <button
                onClick={() => setSelected(null)}
                aria-label="Close details"
              >
                ×
              </button>
            </div>

            <span className={statusClass(selected.status)}>
              {selected.status}
            </span>

            <div className="calendar-detail-section">
              <span>Customer</span>
              <strong>{selected.customer}</strong>
              <p>{selected.email || "No email recorded"}</p>
              <p>{selected.phone || "No phone recorded"}</p>
            </div>

            <div className="calendar-detail-section">
              <span>Service</span>
              <strong>{selected.service}</strong>
              <p>{selected.address}</p>
            </div>

            <div className="calendar-detail-section">
              <span>Scheduled</span>
              <strong>
                {new Date(`${selected.date}T12:00:00`).toLocaleDateString(
                  "en-US",
                  {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  },
                )}
              </strong>
              <p>
                {formatTime(selected.time)} · {selected.duration} minutes
              </p>
            </div>

            <div className="calendar-detail-section">
              <span>Job value</span>
              <strong>{money(selected.price)}</strong>
            </div>

            <div className="calendar-detail-section">
              <span>Internal notes</span>
              <p>{selected.notes || "No notes added."}</p>
            </div>

            <Link
              className="calendar-bookings-link calendar-detail-link"
              to="/dashboard/bookings"
            >
              Open booking register
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
