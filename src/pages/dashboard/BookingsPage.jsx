import { useMemo, useState } from "react";
import { useBookings } from "../../app/providers/BookingProvider.jsx";

const customers = [
  {
    name: "Michael Anderson",
    email: "michael@example.com",
    phone: "+1 (555) 012-4831",
    address: "124 Oak Street, Austin, TX",
  },
  {
    name: "Sarah Mitchell",
    email: "sarah@example.com",
    phone: "+1 (555) 019-2240",
    address: "82 Lakeview Drive, Austin, TX",
  },
  {
    name: "James Wilson",
    email: "james@example.com",
    phone: "+1 (555) 016-8302",
    address: "450 Commerce Avenue, Austin, TX",
  },
  {
    name: "Emily Davis",
    email: "emily@example.com",
    phone: "+1 (555) 014-9912",
    address: "19 Willow Lane, Austin, TX",
  },
  {
    name: "Robert Taylor",
    email: "robert@example.com",
    phone: "+1 (555) 018-7721",
    address: "600 Market Street, Austin, TX",
  },
  {
    name: "Olivia Brown",
    email: "olivia@example.com",
    phone: "+1 (555) 011-6723",
    address: "37 Pine Court, Austin, TX",
  },
];

const services = [
  "Driveway cleaning",
  "House washing",
  "Patio cleaning",
  "Window cleaning",
  "Roof cleaning",
  "Concrete cleaning",
  "Commercial building washing",
  "Parking area cleaning",
];

const blankForm = {
  customer: "",
  service: "",
  address: "",
  date: "",
  time: "09:00",
  duration: 60,
  price: "",
  status: "Scheduled",
  notes: "",
};

const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const dateLabel = (value) => {
  if (!value) return "Not set";

  return new Date(`${value}T12:00:00`).toLocaleDateString("en-US", {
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

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
};

const statusClass = (status) =>
  `booking-status booking-status--${status.toLowerCase().replaceAll(" ", "-")}`;

export default function BookingsPage() {
  const { bookings, setBookings } = useBookings();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [error, setError] = useState("");

  const filteredBookings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return bookings
      .filter((booking) => {
        const matchesSearch = [
          booking.id,
          booking.customer,
          booking.service,
          booking.address,
        ].some((value) => value.toLowerCase().includes(query));

        const matchesStatus =
          statusFilter === "All" || booking.status === statusFilter;

        const matchesDate = !dateFilter || booking.date === dateFilter;

        return matchesSearch && matchesStatus && matchesDate;
      })
      .sort((a, b) =>
        `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`),
      );
  }, [bookings, search, statusFilter, dateFilter]);

  const stats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);

    return {
      total: bookings.length,
      today: bookings.filter(
        (booking) => booking.date === today && booking.status !== "Cancelled",
      ).length,
      upcoming: bookings.filter(
        (booking) =>
          booking.date >= today &&
          ["Scheduled", "Confirmed"].includes(booking.status),
      ).length,
      completed: bookings.filter((booking) => booking.status === "Completed")
        .length,
    };
  }, [bookings]);

  function openCreate() {
    setEditingId(null);
    setForm({
      ...blankForm,
      date: new Date().toISOString().slice(0, 10),
    });
    setError("");
    setModalOpen(true);
  }

  function openEdit(booking) {
    setEditingId(booking.id);
    setForm({
      customer: booking.customer,
      service: booking.service,
      address: booking.address,
      date: booking.date,
      time: booking.time,
      duration: booking.duration,
      price: booking.price,
      status: booking.status,
      notes: booking.notes || "",
    });
    setError("");
    setModalOpen(true);
  }

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));

    if (field === "customer") {
      const customer = customers.find((item) => item.name === value);

      if (customer) {
        setForm((current) => ({
          ...current,
          customer: value,
          address: customer.address,
        }));
      }
    }
  }

  function saveBooking(event) {
    event.preventDefault();

    if (
      !form.customer ||
      !form.service ||
      !form.address.trim() ||
      !form.date ||
      !form.time ||
      Number(form.price) < 0
    ) {
      setError("Complete all required fields and enter a valid price.");
      return;
    }

    const customer = customers.find((item) => item.name === form.customer);

    const bookingData = {
      ...form,
      duration: Number(form.duration),
      price: Number(form.price),
      email: customer?.email || "",
      phone: customer?.phone || "",
    };

    if (editingId) {
      setBookings((current) =>
        current.map((booking) =>
          booking.id === editingId ? { ...booking, ...bookingData } : booking,
        ),
      );

      setSelected((current) =>
        current?.id === editingId ? { ...current, ...bookingData } : current,
      );
    } else {
      const id = `BK-${new Date().getFullYear()}-${String(Date.now()).slice(
        -5,
      )}`;

      const newBooking = {
        id,
        ...bookingData,
      };

      setBookings((current) => [newBooking, ...current]);
      setSelected(newBooking);
    }

    setModalOpen(false);
    setError("");
  }

  function updateStatus(id, status) {
    setBookings((current) =>
      current.map((booking) =>
        booking.id === id ? { ...booking, status } : booking,
      ),
    );

    setSelected((current) =>
      current?.id === id ? { ...current, status } : current,
    );
  }

  function deleteBooking(id) {
    if (!window.confirm("Delete this booking? This cannot be undone.")) {
      return;
    }

    setBookings((current) => current.filter((booking) => booking.id !== id));
    setSelected(null);
  }

  return (
    <div className="bookings-page">
      <div className="bookings-heading">
        <div>
          <span className="bookings-eyebrow">OPERATIONS</span>
          <h1>Bookings</h1>
          <p>Manage appointments, customer jobs and service schedules.</p>
        </div>

        <button className="booking-primary-button" onClick={openCreate}>
          <span>+</span> New booking
        </button>
      </div>

      <div className="booking-stats">
        <div className="booking-stat-card">
          <span>Total bookings</span>
          <strong>{stats.total}</strong>
          <small>All recorded jobs</small>
        </div>
        <div className="booking-stat-card">
          <span>Today's jobs</span>
          <strong>{stats.today}</strong>
          <small>Scheduled for today</small>
        </div>
        <div className="booking-stat-card">
          <span>Upcoming</span>
          <strong>{stats.upcoming}</strong>
          <small>Scheduled or confirmed</small>
        </div>
        <div className="booking-stat-card">
          <span>Completed</span>
          <strong>{stats.completed}</strong>
          <small>Successfully completed</small>
        </div>
      </div>

      <section className="booking-directory">
        <div className="booking-directory-heading">
          <div>
            <h2>All bookings</h2>
            <p>Review and manage your service appointments.</p>
          </div>
          <span className="booking-result-count">
            {filteredBookings.length} results
          </span>
        </div>

        <div className="booking-toolbar">
          <div className="booking-search">
            <span>⌕</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search bookings, customers or services..."
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by status"
          >
            {[
              "All",
              "Scheduled",
              "Confirmed",
              "In Progress",
              "Completed",
              "Cancelled",
            ].map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
            aria-label="Filter by date"
          />

          {(dateFilter || statusFilter !== "All" || search) && (
            <button
              className="booking-clear-button"
              onClick={() => {
                setSearch("");
                setStatusFilter("All");
                setDateFilter("");
              }}
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="booking-table-wrap">
          <table className="booking-table">
            <thead>
              <tr>
                <th>Booking</th>
                <th>Customer</th>
                <th>Service</th>
                <th>Scheduled</th>
                <th>Price</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((booking) => (
                <tr key={booking.id}>
                  <td>
                    <button
                      className="booking-id-button"
                      onClick={() => setSelected(booking)}
                    >
                      {booking.id}
                    </button>
                  </td>
                  <td>
                    <strong className="booking-customer-name">
                      {booking.customer}
                    </strong>
                    <small>{booking.phone}</small>
                  </td>
                  <td>{booking.service}</td>
                  <td>
                    <strong>{dateLabel(booking.date)}</strong>
                    <small>{timeLabel(booking.time)}</small>
                  </td>
                  <td className="booking-price">{money(booking.price)}</td>
                  <td>
                    <span className={statusClass(booking.status)}>
                      {booking.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="booking-view-button"
                      onClick={() => setSelected(booking)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredBookings.length === 0 && (
            <div className="booking-empty-state">
              <span>▤</span>
              <h3>No bookings found</h3>
              <p>Try changing your filters or create a new booking.</p>
              <button className="booking-primary-button" onClick={openCreate}>
                Create booking
              </button>
            </div>
          )}
        </div>
      </section>

      {modalOpen && (
        <div
          className="booking-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setModalOpen(false);
            }
          }}
        >
          <form className="booking-modal" onSubmit={saveBooking}>
            <div className="booking-modal-heading">
              <div>
                <span className="bookings-eyebrow">
                  {editingId ? "UPDATE RECORD" : "NEW APPOINTMENT"}
                </span>
                <h2>{editingId ? "Edit booking" : "Create booking"}</h2>
                <p>
                  {editingId
                    ? "Update the appointment details below."
                    : "Add a customer job to your booking register."}
                </p>
              </div>
              <button
                type="button"
                className="booking-close-button"
                onClick={() => setModalOpen(false)}
              >
                ×
              </button>
            </div>

            <div className="booking-form-grid">
              <label className="booking-field booking-field--full">
                Customer *
                <select
                  value={form.customer}
                  onChange={(event) =>
                    updateForm("customer", event.target.value)
                  }
                  required
                >
                  <option value="">Select a customer</option>
                  {customers.map((customer) => (
                    <option key={customer.name} value={customer.name}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="booking-field booking-field--full">
                Service *
                <select
                  value={form.service}
                  onChange={(event) =>
                    updateForm("service", event.target.value)
                  }
                  required
                >
                  <option value="">Select a service</option>
                  {services.map((service) => (
                    <option key={service}>{service}</option>
                  ))}
                </select>
              </label>

              <label className="booking-field booking-field--full">
                Service address *
                <input
                  value={form.address}
                  onChange={(event) =>
                    updateForm("address", event.target.value)
                  }
                  placeholder="Enter the job address"
                  required
                />
              </label>

              <label className="booking-field">
                Date *
                <input
                  type="date"
                  value={form.date}
                  onChange={(event) => updateForm("date", event.target.value)}
                  required
                />
              </label>

              <label className="booking-field">
                Start time *
                <input
                  type="time"
                  value={form.time}
                  onChange={(event) => updateForm("time", event.target.value)}
                  required
                />
              </label>

              <label className="booking-field">
                Duration (minutes)
                <input
                  type="number"
                  min="15"
                  step="15"
                  value={form.duration}
                  onChange={(event) =>
                    updateForm("duration", event.target.value)
                  }
                  required
                />
              </label>

              <label className="booking-field">
                Price (USD) *
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(event) => updateForm("price", event.target.value)}
                  placeholder="0.00"
                  required
                />
              </label>

              <label className="booking-field booking-field--full">
                Status
                <select
                  value={form.status}
                  onChange={(event) => updateForm("status", event.target.value)}
                >
                  {[
                    "Scheduled",
                    "Confirmed",
                    "In Progress",
                    "Completed",
                    "Cancelled",
                  ].map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </label>

              <label className="booking-field booking-field--full">
                Internal notes
                <textarea
                  rows="3"
                  value={form.notes}
                  onChange={(event) => updateForm("notes", event.target.value)}
                  placeholder="Access instructions, customer preferences..."
                />
              </label>
            </div>

            {error && <p className="booking-form-error">{error}</p>}

            <div className="booking-modal-actions">
              <button
                type="button"
                className="booking-secondary-button"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button className="booking-primary-button" type="submit">
                {editingId ? "Save changes" : "Create booking"}
              </button>
            </div>
          </form>
        </div>
      )}

      {selected && (
        <div
          className="booking-drawer-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelected(null);
            }
          }}
        >
          <aside className="booking-drawer">
            <div className="booking-drawer-heading">
              <div>
                <span className="bookings-eyebrow">BOOKING DETAILS</span>
                <h2>{selected.id}</h2>
              </div>
              <button
                className="booking-close-button"
                onClick={() => setSelected(null)}
              >
                ×
              </button>
            </div>

            <span className={statusClass(selected.status)}>
              {selected.status}
            </span>

            <div className="booking-detail-section">
              <h3>Customer</h3>
              <strong>{selected.customer}</strong>
              <p>{selected.email || "No email recorded"}</p>
              <p>{selected.phone || "No phone recorded"}</p>
            </div>

            <div className="booking-detail-section">
              <h3>Service</h3>
              <strong>{selected.service}</strong>
              <p>{selected.address}</p>
            </div>

            <div className="booking-detail-grid">
              <div>
                <span>Date</span>
                <strong>{dateLabel(selected.date)}</strong>
              </div>
              <div>
                <span>Start time</span>
                <strong>{timeLabel(selected.time)}</strong>
              </div>
              <div>
                <span>Duration</span>
                <strong>{selected.duration} minutes</strong>
              </div>
              <div>
                <span>Job value</span>
                <strong>{money(selected.price)}</strong>
              </div>
            </div>

            <div className="booking-detail-section">
              <h3>Internal notes</h3>
              <p>{selected.notes || "No notes added."}</p>
            </div>

            <div className="booking-detail-section">
              <h3>Update status</h3>
              <select
                value={selected.status}
                onChange={(event) =>
                  updateStatus(selected.id, event.target.value)
                }
              >
                {[
                  "Scheduled",
                  "Confirmed",
                  "In Progress",
                  "Completed",
                  "Cancelled",
                ].map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </div>

            <div className="booking-drawer-actions">
              <button
                className="booking-secondary-button"
                onClick={() => openEdit(selected)}
              >
                Edit booking
              </button>
              <button
                className="booking-danger-button"
                onClick={() => deleteBooking(selected.id)}
              >
                Delete
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
