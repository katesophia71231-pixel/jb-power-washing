import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:4000"
).replace(/\/+$/, "");

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(
    `${API_BASE_URL}/api/customer-portal${endpoint}`,
    {
      credentials: "include",
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    },
  );

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok || result.success === false) {
    throw new Error(result.message || "Unable to complete your request.");
  }

  return result.data ?? result;
}

function unwrap(data, key) {
  return data?.[key] ?? data;
}

function useResource(endpoint, key) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const result = await apiRequest(endpoint);
        if (active) setData(unwrap(result, key));
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [endpoint, key]);

  return { data, loading, error };
}

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(value ?? 0));
}

function formatDate(value) {
  if (!value) return "Not scheduled";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatTime(value) {
  if (!value) return "Time not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function humanize(value) {
  if (!value) return "Unknown";

  return String(value)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getName(person) {
  return (
    person?.fullName ||
    [
      person?.firstName || person?.first_name,
      person?.lastName || person?.last_name,
    ]
      .filter(Boolean)
      .join(" ") ||
    "Customer"
  );
}

function getServices(services) {
  if (!Array.isArray(services) || services.length === 0) {
    return "Service details unavailable";
  }

  return (
    services
      .map(
        (service) => service.description || service.serviceName || service.name,
      )
      .filter(Boolean)
      .join(", ") || "Service details unavailable"
  );
}

function getAddress(item) {
  return (
    [
      item?.service_address || item?.addressLine1,
      item?.address_line2 || item?.addressLine2,
      item?.city,
      item?.state,
      item?.postal_code || item?.postalCode,
    ]
      .filter(Boolean)
      .join(", ") || "No service address provided"
  );
}

function PageHeading({ eyebrow, title, description, children }) {
  return (
    <div className="portal-page-heading">
      <div>
        {eyebrow && <span className="portal-section-kicker">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children}
    </div>
  );
}

function Status({ value }) {
  const type = String(value || "unknown")
    .toLowerCase()
    .replaceAll("_", "-")
    .replaceAll(" ", "-");

  return (
    <span className={`portal-status portal-status--${type}`}>
      {humanize(value)}
    </span>
  );
}

function EmptyState({ title, description, action }) {
  return (
    <div className="portal-empty-state">
      <span className="portal-empty-icon">◇</span>
      <strong>{title}</strong>
      <p>{description}</p>
      {action}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="portal-panel">
      <p>Loading your information...</p>
    </div>
  );
}

function ErrorState({ message, retry }) {
  return (
    <div className="portal-panel">
      <p role="alert">{message}</p>
      {retry && (
        <button className="portal-secondary-button" onClick={retry}>
          Try again
        </button>
      )}
    </div>
  );
}

function CollectionPage({
  eyebrow,
  title,
  description,
  endpoint,
  collectionKey,
  renderItems,
  emptyTitle,
  emptyDescription,
}) {
  const { data, loading, error } = useResource(endpoint, collectionKey);
  const items = Array.isArray(data) ? data : [];

  return (
    <div className="portal-page">
      <PageHeading eyebrow={eyebrow} title={title} description={description} />

      {loading && <LoadingState />}
      {!loading && error && <ErrorState message={error} />}

      {!loading && !error && items.length === 0 && (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      )}

      {!loading && !error && items.length > 0 && renderItems(items)}
    </div>
  );
}

function OverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadOverview() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE_URL}/api/customer-portal/overview`,
          { credentials: "include" },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Unable to load your overview.");
        }

        if (active) setData(result.data);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOverview();

    return () => {
      active = false;
    };
  }, []);

  const customer = data?.customer;
  const summary = data?.summary;
  const nextBooking = data?.nextBooking;
  const activity = data?.recentActivity || [];

  const dateFormat = (value, options = {}) =>
    value
      ? new Intl.DateTimeFormat("en-US", options).format(new Date(value))
      : "Not scheduled";

  const serviceName = (booking) =>
    booking?.services
      ?.map((service) => service.description)
      .filter(Boolean)
      .join(", ") || "Scheduled service";

  if (loading) {
    return (
      <div className="portal-page">
        <PageHeading
          eyebrow="CUSTOMER DASHBOARD"
          title="Your overview"
          description="Loading your account information..."
        />
        <div className="portal-stat-grid">
          {[1, 2, 3, 4].map((item) => (
            <div className="portal-stat-card" key={item}>
              <span className="portal-stat-label">Loading</span>
              <strong>—</strong>
              <span className="portal-stat-foot">Please wait</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="portal-page">
        <PageHeading
          eyebrow="CUSTOMER DASHBOARD"
          title="Unable to load your overview"
          description={error}
        />
        <button
          className="portal-secondary-button"
          type="button"
          onClick={() => window.location.reload()}
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="portal-page">
      <PageHeading
        eyebrow="CUSTOMER DASHBOARD"
        title={`Welcome back, ${customer?.firstName || "Customer"}`}
        description="Here's what's happening with your services."
        action={
          <Link className="portal-primary-button" to="/contact">
            Request a service <span>↗</span>
          </Link>
        }
      />

      <div className="portal-stat-grid">
        <article className="portal-stat-card">
          <span className="portal-stat-icon portal-stat-icon--blue">▦</span>
          <span className="portal-stat-label">Total bookings</span>
          <strong>{summary?.total_bookings ?? 0}</strong>
          <span className="portal-stat-foot">Across your account</span>
        </article>

        <article className="portal-stat-card">
          <span className="portal-stat-icon portal-stat-icon--purple">▤</span>
          <span className="portal-stat-label">Open quotes</span>
          <strong>{summary?.open_quotes ?? 0}</strong>
          <span className="portal-stat-foot">Awaiting your response</span>
        </article>

        <article className="portal-stat-card">
          <span className="portal-stat-icon portal-stat-icon--amber">$</span>
          <span className="portal-stat-label">Outstanding balance</span>
          <strong>{money(summary?.outstanding_balance)}</strong>
          <span className="portal-stat-foot">Across unpaid invoices</span>
        </article>

        <article className="portal-stat-card">
          <span className="portal-stat-icon portal-stat-icon--green">✓</span>
          <span className="portal-stat-label">Completed services</span>
          <strong>{summary?.completed_services ?? 0}</strong>
          <span className="portal-stat-foot">Successfully completed</span>
        </article>
      </div>

      <div className="portal-content-grid">
        <section className="portal-panel portal-next-booking">
          <div className="portal-panel-heading">
            <div>
              <span className="portal-section-kicker">UP NEXT</span>
              <h2>Your next appointment</h2>
            </div>
            {nextBooking && <Status value={nextBooking.status} />}
          </div>

          {nextBooking ? (
            <>
              <div className="portal-appointment-date">
                <span className="portal-calendar-month">
                  {dateFormat(nextBooking.scheduled_start, {
                    month: "short",
                  }).toUpperCase()}
                </span>
                <strong>
                  {dateFormat(nextBooking.scheduled_start, { day: "2-digit" })}
                </strong>
                <span>
                  {dateFormat(nextBooking.scheduled_start, { year: "numeric" })}
                </span>
              </div>

              <div className="portal-appointment-info">
                <h3>{serviceName(nextBooking)}</h3>
                <p>
                  <span>◷</span>{" "}
                  {dateFormat(nextBooking.scheduled_start, {
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
                <p>
                  <span>⌖</span>{" "}
                  {[
                    nextBooking.service_address,
                    nextBooking.city,
                    nextBooking.state,
                  ]
                    .filter(Boolean)
                    .join(", ") || "Address not provided"}
                </p>
              </div>

              <div className="portal-panel-footer">
                <span>Booking {nextBooking.booking_number}</span>
                <Link to={`/portal/bookings/${nextBooking.id}`}>
                  View details <span>→</span>
                </Link>
              </div>
            </>
          ) : (
            <EmptyState
              title="No upcoming appointments"
              description="Your next scheduled service will appear here."
              action={
                <Link className="portal-secondary-button" to="/contact">
                  Request a service
                </Link>
              }
            />
          )}
        </section>

        <section className="portal-panel">
          <div className="portal-panel-heading">
            <div>
              <span className="portal-section-kicker">ACCOUNT</span>
              <h2>Quick actions</h2>
            </div>
          </div>

          <div className="portal-quick-links">
            <Link to="/portal/quotes">
              <span className="portal-quick-icon">▤</span>
              <span>
                <strong>Review quotes</strong>
                <small>Check estimates and approvals</small>
              </span>
              <b>→</b>
            </Link>

            <Link to="/portal/bookings">
              <span className="portal-quick-icon">▦</span>
              <span>
                <strong>View bookings</strong>
                <small>See your upcoming appointments</small>
              </span>
              <b>→</b>
            </Link>

            <Link to="/portal/invoices">
              <span className="portal-quick-icon">▧</span>
              <span>
                <strong>View invoices</strong>
                <small>Review balances and payments</small>
              </span>
              <b>→</b>
            </Link>

            <Link to="/portal/settings">
              <span className="portal-quick-icon">⚙</span>
              <span>
                <strong>Account settings</strong>
                <small>Manage your profile</small>
              </span>
              <b>→</b>
            </Link>
          </div>
        </section>
      </div>

      <section className="portal-panel portal-recent-panel">
        <div className="portal-panel-heading">
          <div>
            <span className="portal-section-kicker">RECENT ACTIVITY</span>
            <h2>Your latest updates</h2>
          </div>
          <Link className="portal-text-link" to="/portal/history">
            View history →
          </Link>
        </div>

        {activity.length ? (
          <div className="portal-activity-list">
            {activity.map((item, index) => (
              <div
                className="portal-activity-item"
                key={`${item.type}-${item.id}`}
              >
                <span
                  className={`portal-activity-dot ${
                    item.type === "booking"
                      ? "portal-dot--blue"
                      : item.type === "invoice"
                        ? "portal-dot--amber"
                        : "portal-dot--green"
                  }`}
                />
                <div>
                  <strong>{item.title || item.type}</strong>
                  <p>{item.description || item.status || "Account update"}</p>
                </div>
                <time>
                  {dateFormat(item.created_at, {
                    month: "short",
                    day: "numeric",
                  })}
                </time>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No recent activity"
            description="Updates about your quotes, bookings and invoices will appear here."
          />
        )}
      </section>
    </div>
  );
}

function QuotesPage() {
  const { data, loading, error } = useResource("/quotes", "quotes");
  const [filter, setFilter] = useState("All");

  const quotes = Array.isArray(data) ? data : [];

  const filters = [
    "All",
    "Draft",
    "Awaiting response",
    "Approved",
    "Rejected",
    "Expired",
    "Converted",
  ];

  function getQuoteStatus(status) {
    const statuses = {
      draft: "Draft",
      sent: "Awaiting response",
      accepted: "Approved",
      rejected: "Rejected",
      expired: "Expired",
      converted: "Converted",
    };

    return statuses[String(status || "").toLowerCase()] || humanize(status);
  }

  const visible = quotes.filter(
    (quote) => filter === "All" || getQuoteStatus(quote.status) === filter,
  );

  return (
    <div className="portal-page">
      <PageHeading
        eyebrow="YOUR ACCOUNT"
        title="My quotes"
        description="Review your service estimates and their current status."
      />

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} />
      ) : (
        <section className="portal-panel portal-table-panel">
          <div className="portal-panel-heading portal-table-heading">
            <div>
              <span className="portal-section-kicker">ESTIMATES</span>
              <h2>
                Your quotes{" "}
                <span className="portal-count">{quotes.length}</span>
              </h2>
            </div>

            <div className="portal-filter-row">
              {filters.map((item) => (
                <button
                  key={item}
                  className={
                    filter === item
                      ? "portal-filter portal-filter--active"
                      : "portal-filter"
                  }
                  onClick={() => setFilter(item)}
                  type="button"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {visible.length ? (
            <div className="portal-table-wrap">
              <table className="portal-table">
                <thead>
                  <tr>
                    <th>QUOTE</th>
                    <th>SERVICE</th>
                    <th>CREATED</th>
                    <th>VALID UNTIL</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((quote) => (
                    <tr key={quote.id}>
                      <td>
                        <strong>{quote.quote_number || quote.id}</strong>
                      </td>
                      <td>{getServices(quote.items)}</td>
                      <td>{formatDate(quote.created_at)}</td>
                      <td>{formatDate(quote.valid_until)}</td>
                      <td className="portal-table-amount">
                        {money(quote.total)}
                      </td>
                      <td>
                        <Status value={getQuoteStatus(quote.status)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title={quotes.length ? "No quotes found" : "No quotes yet"}
              description={
                quotes.length
                  ? "There are no quotes in this category."
                  : "When a quote is prepared for you, it will appear here."
              }
            />
          )}
        </section>
      )}
    </div>
  );
}

function BookingsPage() {
  const { data, loading, error } = useResource("/bookings", "bookings");
  const [filter, setFilter] = useState("All");

  const bookings = Array.isArray(data) ? data : [];

  const filters = [
    "All",
    "Confirmed",
    "Pending",
    "In progress",
    "Completed",
    "Cancelled",
  ];

  const visibleBookings = bookings.filter(
    (booking) =>
      filter === "All" ||
      humanize(booking.status).toLowerCase() === filter.toLowerCase(),
  );

  return (
    <div className="portal-page">
      <PageHeading
        eyebrow="YOUR APPOINTMENTS"
        title="My bookings"
        description="View and manage your scheduled power washing services."
        action={
          <Link className="portal-primary-button" to="/contact">
            Request a service <span>↗</span>
          </Link>
        }
      />

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} />
      ) : (
        <section className="portal-panel portal-table-panel">
          <div className="portal-panel-heading portal-table-heading">
            <div>
              <span className="portal-section-kicker">APPOINTMENTS</span>
              <h2>
                Your bookings{" "}
                <span className="portal-count">{bookings.length}</span>
              </h2>
            </div>

            <div className="portal-filter-row">
              {filters.map((item) => (
                <button
                  key={item}
                  className={
                    filter === item
                      ? "portal-filter portal-filter--active"
                      : "portal-filter"
                  }
                  onClick={() => setFilter(item)}
                  type="button"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {visibleBookings.length ? (
            <div className="portal-table-wrap">
              <table className="portal-table">
                <thead>
                  <tr>
                    <th>BOOKING</th>
                    <th>SERVICE</th>
                    <th>SCHEDULED</th>
                    <th>LOCATION</th>
                    <th>STATUS</th>
                    <th></th>
                  </tr>
                </thead>

                <tbody>
                  {visibleBookings.map((booking) => {
                    const scheduledDate = booking.scheduled_start
                      ? new Date(booking.scheduled_start)
                      : null;

                    const validDate =
                      scheduledDate && !Number.isNaN(scheduledDate.getTime());

                    const address = [
                      booking.service_address,
                      booking.city,
                      booking.state,
                      booking.postal_code,
                    ]
                      .filter(Boolean)
                      .join(", ");

                    const services = Array.isArray(booking.services)
                      ? booking.services
                          .map(
                            (service) =>
                              service.description ||
                              service.serviceName ||
                              service.name,
                          )
                          .filter(Boolean)
                          .join(", ")
                      : "";

                    return (
                      <tr key={booking.id}>
                        <td>
                          <strong>
                            {booking.booking_number || booking.id}
                          </strong>
                        </td>

                        <td>{services || "Scheduled service"}</td>

                        <td>
                          {validDate
                            ? scheduledDate.toLocaleString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                                hour: "numeric",
                                minute: "2-digit",
                              })
                            : "Date to be confirmed"}
                        </td>

                        <td>{address || "Not specified"}</td>

                        <td>
                          <Status value={booking.status} />
                        </td>

                        <td>
                          <Link
                            className="portal-row-action"
                            to={`/portal/bookings/${booking.id}`}
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title={bookings.length ? "No bookings found" : "No bookings yet"}
              description={
                bookings.length
                  ? "There are no bookings in this category."
                  : "When you schedule a service, your appointment will appear here."
              }
              action={
                bookings.length ? null : (
                  <Link className="portal-secondary-button" to="/contact">
                    Request a service
                  </Link>
                )
              }
            />
          )}
        </section>
      )}
    </div>
  );
}

function BookingDetailsPage() {
  const { id } = useParams();
  const { data, loading, error } = useResource(
    `/bookings/${encodeURIComponent(id)}`,
    "booking",
  );

  const booking = data;

  if (loading) {
    return (
      <div className="portal-page">
        <LoadingState />
      </div>
    );
  }

  if (error) {
    return (
      <div className="portal-page">
        <Link className="portal-back-button" to="/portal/bookings">
          ← Back to bookings
        </Link>
        <ErrorState message={error} />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="portal-page">
        <PageHeading
          eyebrow="APPOINTMENT"
          title="Booking not found"
          description="This booking could not be found in your account."
        />
        <Link className="portal-text-link" to="/portal/bookings">
          ← Back to bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="portal-page">
      <Link className="portal-back-button" to="/portal/bookings">
        ← Back to bookings
      </Link>

      <PageHeading
        eyebrow="BOOKING DETAILS"
        title={getServices(booking.services)}
        description={`Reference ${booking.booking_number || booking.id}`}
      />

      <div className="portal-detail-grid">
        <section className="portal-panel">
          <div className="portal-panel-heading">
            <div>
              <span className="portal-section-kicker">APPOINTMENT</span>
              <h2>Booking information</h2>
            </div>
            <Status value={booking.status} />
          </div>

          <div className="portal-detail-list">
            <div>
              <span>Date</span>
              <strong>{formatDate(booking.scheduled_start)}</strong>
            </div>
            <div>
              <span>Start time</span>
              <strong>{formatTime(booking.scheduled_start)}</strong>
            </div>
            <div>
              <span>End time</span>
              <strong>{formatTime(booking.scheduled_end)}</strong>
            </div>
            <div>
              <span>Service address</span>
              <strong>{getAddress(booking)}</strong>
            </div>
            <div>
              <span>Booking reference</span>
              <strong>{booking.booking_number || booking.id}</strong>
            </div>
          </div>
        </section>

        <section className="portal-panel">
          <span className="portal-section-kicker">SERVICES</span>
          <h2>Included services</h2>

          {Array.isArray(booking.services) && booking.services.length > 0 ? (
            <div className="portal-detail-list">
              {booking.services.map((service, index) => (
                <div key={service.id || index}>
                  <span>
                    {service.description || service.serviceName || service.name}
                  </span>
                  <strong>
                    {service.quantity ? `Quantity: ${service.quantity}` : ""}
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <p>Service details are not available.</p>
          )}

          {booking.notes && (
            <>
              <h3>Additional notes</h3>
              <p>{booking.notes}</p>
            </>
          )}
        </section>
      </div>

      <div className="portal-panel">
        <h2>Billing</h2>
        <p>Check your invoices for any charges associated with this booking.</p>
        <Link to="/portal/invoices" className="portal-secondary-button">
          View invoices →
        </Link>
      </div>
    </div>
  );
}

function InvoicesPage() {
  const { data, loading, error } = useResource("/invoices", null);
  const [selected, setSelected] = useState(null);

  const invoices = Array.isArray(data?.invoices) ? data.invoices : [];
  const summary = data?.summary || {};

  const visibleInvoice = invoices.find((invoice) => invoice.id === selected);

  return (
    <div className="portal-page">
      <PageHeading
        eyebrow="YOUR ACCOUNT"
        title="My invoices"
        description="Review invoice totals, payment progress and outstanding balances."
      />

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} />
      ) : (
        <>
          <div className="portal-invoice-summary">
            <article className="portal-panel">
              <span>Total invoiced</span>
              <strong>{money(summary.total_invoiced)}</strong>
              <small>Across {invoices.length} invoices</small>
            </article>

            <article className="portal-panel">
              <span>Amount paid</span>
              <strong className="portal-positive">
                {money(summary.total_paid)}
              </strong>
              <small>Recorded payments</small>
            </article>

            <article className="portal-panel">
              <span>Outstanding</span>
              <strong>{money(summary.outstanding_balance)}</strong>
              <small>Remaining invoice balance</small>
            </article>
          </div>

          <section className="portal-panel portal-table-panel">
            <div className="portal-panel-heading portal-table-heading">
              <div>
                <span className="portal-section-kicker">BILLING</span>
                <h2>Invoice history</h2>
              </div>
            </div>

            {invoices.length ? (
              <div className="portal-table-wrap">
                <table className="portal-table portal-invoice-table">
                  <thead>
                    <tr>
                      <th>INVOICE</th>
                      <th>ISSUED</th>
                      <th>DUE DATE</th>
                      <th>AMOUNT</th>
                      <th>STATUS</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((invoice) => (
                      <tr key={invoice.id}>
                        <td>
                          <strong>
                            {invoice.invoice_number || invoice.id}
                          </strong>
                        </td>
                        <td>{formatDate(invoice.issue_date)}</td>
                        <td>{formatDate(invoice.due_date)}</td>
                        <td className="portal-table-amount">
                          {money(invoice.total)}
                        </td>
                        <td>
                          <Status value={invoice.status} />
                        </td>
                        <td>
                          <button
                            className="portal-row-action"
                            type="button"
                            onClick={() => setSelected(invoice.id)}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                title="No invoices yet"
                description="Invoices issued to your account will appear here."
              />
            )}
          </section>

          {visibleInvoice && (
            <div
              className="portal-modal-backdrop"
              role="presentation"
              onClick={() => setSelected(null)}
            >
              <section
                className="portal-invoice-modal"
                role="dialog"
                aria-modal="true"
                aria-label="Invoice details"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="portal-modal-heading">
                  <div>
                    <span className="portal-section-kicker">
                      INVOICE DETAILS
                    </span>
                    <h2>
                      {visibleInvoice.invoice_number || visibleInvoice.id}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="Close invoice"
                  >
                    ×
                  </button>
                </div>

                <div className="portal-detail-list">
                  <div>
                    <span>Issue date</span>
                    <strong>{formatDate(visibleInvoice.issue_date)}</strong>
                  </div>
                  <div>
                    <span>Due date</span>
                    <strong>{formatDate(visibleInvoice.due_date)}</strong>
                  </div>
                  <div>
                    <span>Invoice total</span>
                    <strong>{money(visibleInvoice.total)}</strong>
                  </div>
                  <div>
                    <span>Amount paid</span>
                    <strong>{money(visibleInvoice.amount_paid)}</strong>
                  </div>
                  <div>
                    <span>Balance</span>
                    <strong>{money(visibleInvoice.balance)}</strong>
                  </div>
                  <div>
                    <span>Status</span>
                    <Status value={visibleInvoice.status} />
                  </div>
                </div>

                {Array.isArray(visibleInvoice.items) &&
                  visibleInvoice.items.length > 0 && (
                    <>
                      <div className="portal-settings-divider" />
                      <h3>Invoice items</h3>

                      <div className="portal-detail-list">
                        {visibleInvoice.items.map((item, index) => (
                          <div key={item.id || index}>
                            <span>{item.description || item.serviceName}</span>
                            <strong>{money(item.lineTotal)}</strong>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                <button
                  className="portal-secondary-button portal-modal-close"
                  type="button"
                  onClick={() => setSelected(null)}
                >
                  Close details
                </button>
              </section>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function HistoryPage() {
  const { data, loading, error } = useResource("/history", "history");
  const history = Array.isArray(data) ? data : [];

  return (
    <div className="portal-page">
      <PageHeading
        eyebrow="YOUR ACCOUNT"
        title="Service history"
        description="A record of services completed for your property."
      />

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} />
      ) : (
        <section className="portal-panel">
          <div className="portal-panel-heading">
            <div>
              <span className="portal-section-kicker">COMPLETED WORK</span>
              <h2>Your service timeline</h2>
            </div>
            <span className="portal-count">
              {history.length} {history.length === 1 ? "service" : "services"}
            </span>
          </div>

          {history.length ? (
            history.map((booking) => (
              <article className="portal-history-item" key={booking.id}>
                <div className="portal-history-marker">✓</div>

                <div className="portal-history-content">
                  <span className="portal-section-kicker">
                    {formatDate(booking.scheduled_start).toUpperCase()}
                  </span>

                  <h3>{getServices(booking.services)}</h3>

                  <p>Completed service at {getAddress(booking)}.</p>

                  <div className="portal-history-meta">
                    <Status value={booking.status} />
                    <span>{booking.booking_number || booking.id}</span>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <EmptyState
              title="No completed services yet"
              description="Completed appointments will appear in your service timeline."
            />
          )}
        </section>
      )}
    </div>
  );
}

function SettingsPage() {
  const { data, loading, error } = useResource("/profile", "profile");

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    companyName: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
  });

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!data) return;

    setForm({
      firstName: data.firstName || "",
      lastName: data.lastName || "",
      phone: data.phone || "",
      companyName: data.companyName || "",
      addressLine1: data.addressLine1 || "",
      addressLine2: data.addressLine2 || "",
      city: data.city || "",
      state: data.state || "",
      postalCode: data.postalCode || "",
    });
  }, [data]);

  function updateField(event) {
    const { name, value } = event.target;

    setForm((current) => ({ ...current, [name]: value }));
    setSaved(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setSaveError("");
    setSaved(false);

    try {
      await apiRequest("/profile", {
        method: "PATCH",
        body: JSON.stringify(form),
      });

      setSaved(true);
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="portal-page">
        <LoadingState />
      </div>
    );
  }

  if (error) {
    return (
      <div className="portal-page">
        <ErrorState message={error} />
      </div>
    );
  }

  const fields = [
    ["firstName", "First name"],
    ["lastName", "Last name"],
    ["phone", "Phone number"],
    ["companyName", "Company name"],
    ["addressLine1", "Address line 1"],
    ["addressLine2", "Address line 2"],
    ["city", "City"],
    ["state", "State"],
    ["postalCode", "ZIP / Postal code"],
  ];

  return (
    <div className="portal-page">
      <PageHeading
        eyebrow="YOUR ACCOUNT"
        title="Account settings"
        description="Manage your contact information and service address."
      />

      <form className="portal-settings-form" onSubmit={handleSubmit}>
        <section className="portal-panel">
          <div className="portal-panel-heading portal-table-heading">
            <div>
              <span className="portal-section-kicker">PERSONAL DETAILS</span>
              <h2>Contact information</h2>
            </div>
          </div>

          <div className="portal-settings-grid">
            {fields.map(([name, label]) => (
              <label className="portal-form-field" key={name}>
                <span>{label}</span>
                <input
                  name={name}
                  value={form[name]}
                  onChange={updateField}
                  maxLength={name === "phone" ? 30 : 200}
                />
              </label>
            ))}

            <label className="portal-form-field">
              <span>Email address</span>
              <input value={data?.email || ""} disabled readOnly />
              <small>
                Contact the business if you need to change your email.
              </small>
            </label>
          </div>
        </section>

        {saveError && <p role="alert">{saveError}</p>}

        <div className="portal-settings-actions">
          {saved && (
            <span className="portal-save-confirmation">
              Your profile has been updated.
            </span>
          )}

          <button
            className="portal-primary-button"
            type="submit"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function PortalPages() {
  const location = useLocation();
  const path = location.pathname;

  if (path === "/portal") return <OverviewPage />;
  if (path === "/portal/quotes") return <QuotesPage />;
  if (path === "/portal/bookings") return <BookingsPage />;
  if (path.startsWith("/portal/bookings/")) return <BookingDetailsPage />;
  if (path === "/portal/invoices") return <InvoicesPage />;
  if (path === "/portal/history") return <HistoryPage />;
  if (path === "/portal/settings") return <SettingsPage />;

  return <OverviewPage />;
}
