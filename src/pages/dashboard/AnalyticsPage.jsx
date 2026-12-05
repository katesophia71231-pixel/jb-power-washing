import { useMemo, useState } from "react";
import { useBookings } from "../../app/providers/BookingProvider.jsx";
import { useInvoices } from "../../app/providers/InvoiceProvider.jsx";

const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const invoiceTotal = (invoice) => {
  const subtotal = (invoice.items || []).reduce(
    (sum, item) => sum + Number(item.quantity || 0) * Number(item.price || 0),
    0,
  );

  return subtotal + subtotal * (Number(invoice.taxRate || 0) / 100);
};

const statusColors = {
  Scheduled: "blue",
  Confirmed: "cyan",
  "In Progress": "purple",
  Completed: "green",
  Cancelled: "red",
};

export default function AnalyticsPage() {
  const { bookings } = useBookings();
  const { invoices } = useInvoices();
  const [view, setView] = useState("services");

  const analytics = useMemo(() => {
    const totalBookings = bookings.length;
    const completed = bookings.filter((item) => item.status === "Completed");
    const active = bookings.filter((item) =>
      ["Scheduled", "Confirmed", "In Progress"].includes(item.status),
    );

    const bookedValue = bookings
      .filter((item) => item.status !== "Cancelled")
      .reduce((sum, item) => sum + Number(item.price || 0), 0);

    const invoiced = invoices.reduce(
      (sum, invoice) => sum + invoiceTotal(invoice),
      0,
    );

    const paid = invoices.reduce(
      (sum, invoice) => sum + Number(invoice.amountPaid || 0),
      0,
    );

    const outstanding = invoices.reduce(
      (sum, invoice) =>
        sum +
        Math.max(0, invoiceTotal(invoice) - Number(invoice.amountPaid || 0)),
      0,
    );

    const serviceMap = {};

    bookings.forEach((booking) => {
      const name = booking.service || "Other";
      if (!serviceMap[name]) serviceMap[name] = { name, count: 0, value: 0 };
      serviceMap[name].count += 1;
      if (booking.status !== "Cancelled") {
        serviceMap[name].value += Number(booking.price || 0);
      }
    });

    const services = Object.values(serviceMap).sort(
      (a, b) => b.value - a.value,
    );

    const statusCounts = Object.keys(statusColors).map((status) => ({
      status,
      count: bookings.filter((item) => item.status === status).length,
      color: statusColors[status],
    }));

    const maxServiceValue = Math.max(1, ...services.map((item) => item.value));

    return {
      totalBookings,
      completed: completed.length,
      active: active.length,
      bookedValue,
      invoiced,
      paid,
      outstanding,
      services,
      statusCounts,
      maxServiceValue,
    };
  }, [bookings, invoices]);

  const completionRate = analytics.totalBookings
    ? Math.round((analytics.completed / analytics.totalBookings) * 100)
    : 0;

  return (
    <main className="analytics-page">
      <header className="ops-module-heading">
        <div>
          <div className="ops-eyebrow">BUSINESS INTELLIGENCE</div>
          <h1>Analytics</h1>
          <p>Understand bookings, service demand and invoice performance.</p>
        </div>
      </header>

      <div className="analytics-notice">
        <span>ⓘ</span>
        <div>
          <strong>Preview workspace analytics</strong>
          <p>
            Figures are calculated from the current sample bookings and
            invoices. They are not connected to a live database or historical
            reporting system.
          </p>
        </div>
      </div>

      <section className="analytics-kpi-grid">
        <article className="analytics-kpi">
          <span>Total booked value</span>
          <strong>{money(analytics.bookedValue)}</strong>
          <small>Non-cancelled booking value</small>
          <div className="analytics-kpi-icon">＄</div>
        </article>

        <article className="analytics-kpi">
          <span>Invoiced revenue</span>
          <strong>{money(analytics.invoiced)}</strong>
          <small>Including recorded invoice tax</small>
          <div className="analytics-kpi-icon">▤</div>
        </article>

        <article className="analytics-kpi">
          <span>Payments recorded</span>
          <strong>{money(analytics.paid)}</strong>
          <small>Amount marked as paid on invoices</small>
          <div className="analytics-kpi-icon">✓</div>
        </article>

        <article className="analytics-kpi">
          <span>Outstanding balance</span>
          <strong>{money(analytics.outstanding)}</strong>
          <small>Remaining invoice balances</small>
          <div className="analytics-kpi-icon">◷</div>
        </article>
      </section>

      <section className="analytics-secondary-grid">
        <article className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <span className="ops-eyebrow">BOOKING PERFORMANCE</span>
              <h2>Booking overview</h2>
            </div>
          </div>

          <div className="analytics-booking-summary">
            <div>
              <strong>{analytics.totalBookings}</strong>
              <span>Total bookings</span>
            </div>
            <div>
              <strong>{analytics.completed}</strong>
              <span>Completed</span>
            </div>
            <div>
              <strong>{analytics.active}</strong>
              <span>Active / upcoming</span>
            </div>
          </div>

          <div className="analytics-progress-heading">
            <span>Completion rate</span>
            <strong>{completionRate}%</strong>
          </div>

          <div
            className="analytics-progress-track"
            role="progressbar"
            aria-valuenow={completionRate}
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <span style={{ width: `${completionRate}%` }} />
          </div>

          <div className="analytics-status-list">
            {analytics.statusCounts.map((item) => (
              <div className="analytics-status-row" key={item.status}>
                <span
                  className={`analytics-status-dot analytics-dot--${item.color}`}
                />
                <span>{item.status}</span>
                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <span className="ops-eyebrow">FINANCIAL SNAPSHOT</span>
              <h2>Invoice collection</h2>
            </div>
          </div>

          <div className="analytics-collection-total">
            <strong>{money(analytics.invoiced)}</strong>
            <span>Total invoiced</span>
          </div>

          <div className="analytics-collection-bar">
            <span
              style={{
                width: `${
                  analytics.invoiced > 0
                    ? Math.min(100, (analytics.paid / analytics.invoiced) * 100)
                    : 0
                }%`,
              }}
            />
          </div>

          <div className="analytics-collection-legend">
            <div>
              <span className="analytics-legend-dot analytics-legend-paid" />
              <span>Paid</span>
              <strong>{money(analytics.paid)}</strong>
            </div>
            <div>
              <span className="analytics-legend-dot analytics-legend-due" />
              <span>Outstanding</span>
              <strong>{money(analytics.outstanding)}</strong>
            </div>
          </div>

          <p className="analytics-footnote">
            Collection progress is based on invoice amounts and recorded
            payments.
          </p>
        </article>
      </section>

      <section className="analytics-panel analytics-service-panel">
        <div className="analytics-panel-heading analytics-service-heading">
          <div>
            <span className="ops-eyebrow">SERVICE PERFORMANCE</span>
            <h2>Service breakdown</h2>
            <p>Compare the number of bookings and their non-cancelled value.</p>
          </div>

          <div className="analytics-view-toggle">
            <button
              className={view === "services" ? "active" : ""}
              onClick={() => setView("services")}
            >
              Value
            </button>
            <button
              className={view === "volume" ? "active" : ""}
              onClick={() => setView("volume")}
            >
              Bookings
            </button>
          </div>
        </div>

        {analytics.services.length ? (
          <div className="analytics-service-list">
            {analytics.services.map((service) => {
              const amount =
                view === "services" ? service.value : service.count;
              const maximum =
                view === "services"
                  ? analytics.maxServiceValue
                  : Math.max(
                      1,
                      ...analytics.services.map((item) => item.count),
                    );

              return (
                <div className="analytics-service-row" key={service.name}>
                  <div className="analytics-service-label">
                    <strong>{service.name}</strong>
                    <span>
                      {view === "services"
                        ? money(service.value)
                        : `${service.count} bookings`}
                    </span>
                  </div>
                  <div className="analytics-service-track">
                    <span style={{ width: `${(amount / maximum) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="analytics-empty">
            No booking data is available yet.
          </div>
        )}
      </section>
    </main>
  );
}
