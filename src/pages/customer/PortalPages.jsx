import { useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

const quotes = [
  {
    id: "QT-2026-001",
    service: "House exterior wash",
    date: "Dec 12, 2026",
    amount: 280,
    status: "Awaiting response",
  },
  {
    id: "QT-2026-002",
    service: "Driveway cleaning",
    date: "Dec 08, 2026",
    amount: 160,
    status: "Approved",
  },
  {
    id: "QT-2026-003",
    service: "Patio pressure washing",
    date: "Nov 24, 2026",
    amount: 125,
    status: "Expired",
  },
];

const bookings = [
  {
    id: "BK-2026-001",
    service: "House exterior wash",
    date: "Dec 12, 2026",
    time: "9:00 AM - 11:00 AM",
    address: "125 Oak Street, Springfield",
    status: "Confirmed",
    amount: 280,
  },
  {
    id: "BK-2026-002",
    service: "Driveway cleaning",
    date: "Dec 18, 2026",
    time: "1:00 PM - 2:30 PM",
    address: "125 Oak Street, Springfield",
    status: "Pending",
    amount: 160,
  },
  {
    id: "BK-2026-003",
    service: "Patio pressure washing",
    date: "Nov 15, 2026",
    time: "10:00 AM - 11:00 AM",
    address: "125 Oak Street, Springfield",
    status: "Completed",
    amount: 125,
  },
];

const invoices = [
  {
    id: "INV-2026-001",
    service: "House exterior wash",
    date: "Dec 12, 2026",
    due: "Dec 19, 2026",
    amount: 280,
    paid: 0,
    status: "Unpaid",
  },
  {
    id: "INV-2026-002",
    service: "Driveway cleaning",
    date: "Dec 01, 2026",
    due: "Dec 08, 2026",
    amount: 160,
    paid: 100,
    status: "Partially paid",
  },
  {
    id: "INV-2026-003",
    service: "Patio pressure washing",
    date: "Nov 15, 2026",
    due: "Nov 22, 2026",
    amount: 125,
    paid: 125,
    status: "Paid",
  },
];

const money = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount);

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="portal-page-heading">
      <div>
        <span className="portal-eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function Status({ value }) {
  const type = value.toLowerCase().replaceAll(" ", "-");
  return (
    <span className={`portal-status portal-status--${type}`}>{value}</span>
  );
}

function EmptyState({ title, description }) {
  return (
    <div className="portal-empty-state">
      <span className="portal-empty-icon">◇</span>
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  );
}

function OverviewPage() {
  const nextBooking = bookings[0];

  return (
    <div className="portal-page">
      <PageHeading
        eyebrow="CUSTOMER DASHBOARD"
        title="Welcome back, Michael"
        description="Here's what's happening with your services."
        action={
          <Link className="portal-primary-button" to="/contact">
            Request a service <span>↗</span>
          </Link>
        }
      />

      <div className="portal-preview-notice">
        <span className="portal-notice-icon">i</span>
        <div>
          <strong>Preview account</strong>
          <p>
            These are example records to demonstrate the customer experience.
            Your live account data will appear after backend integration.
          </p>
        </div>
      </div>

      <div className="portal-stat-grid">
        <article className="portal-stat-card">
          <span className="portal-stat-icon portal-stat-icon--blue">▦</span>
          <span className="portal-stat-label">Total bookings</span>
          <strong>3</strong>
          <span className="portal-stat-foot">Across your account</span>
        </article>
        <article className="portal-stat-card">
          <span className="portal-stat-icon portal-stat-icon--purple">▤</span>
          <span className="portal-stat-label">Open quotes</span>
          <strong>1</strong>
          <span className="portal-stat-foot">Awaiting your response</span>
        </article>
        <article className="portal-stat-card">
          <span className="portal-stat-icon portal-stat-icon--amber">$</span>
          <span className="portal-stat-label">Outstanding balance</span>
          <strong>{money(340)}</strong>
          <span className="portal-stat-foot">Across unpaid invoices</span>
        </article>
        <article className="portal-stat-card">
          <span className="portal-stat-icon portal-stat-icon--green">✓</span>
          <span className="portal-stat-label">Completed services</span>
          <strong>1</strong>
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
            <Status value={nextBooking.status} />
          </div>
          <div className="portal-appointment-date">
            <span className="portal-calendar-month">DEC</span>
            <strong>12</strong>
            <span>2026</span>
          </div>
          <div className="portal-appointment-info">
            <h3>{nextBooking.service}</h3>
            <p>
              <span>◷</span> {nextBooking.time}
            </p>
            <p>
              <span>⌖</span> {nextBooking.address}
            </p>
          </div>
          <div className="portal-panel-footer">
            <span>Booking {nextBooking.id}</span>
            <Link to={`/portal/bookings/${nextBooking.id}`}>
              View details <span>→</span>
            </Link>
          </div>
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
                <strong>Review a quote</strong>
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
                <small>Manage your profile preferences</small>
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
        <div className="portal-activity-list">
          <div className="portal-activity-item">
            <span className="portal-activity-dot portal-dot--green" />
            <div>
              <strong>Service completed</strong>
              <p>Patio pressure washing was marked as completed.</p>
            </div>
            <time>Nov 15</time>
          </div>
          <div className="portal-activity-item">
            <span className="portal-activity-dot portal-dot--blue" />
            <div>
              <strong>New booking created</strong>
              <p>Your driveway cleaning appointment was added.</p>
            </div>
            <time>Dec 01</time>
          </div>
          <div className="portal-activity-item">
            <span className="portal-activity-dot portal-dot--amber" />
            <div>
              <strong>Quote awaiting response</strong>
              <p>Your house exterior wash estimate is ready.</p>
            </div>
            <time>Dec 02</time>
          </div>
        </div>
      </section>
    </div>
  );
}

function QuotesPage() {
  const [filter, setFilter] = useState("All");
  const filters = ["All", "Awaiting response", "Approved", "Expired"];
  const visible = quotes.filter(
    (quote) => filter === "All" || quote.status === filter,
  );

  return (
    <div className="portal-page">
      <PageHeading
        eyebrow="YOUR ACCOUNT"
        title="My quotes"
        description="Review your service estimates and their current status."
      />
      <div className="portal-preview-notice">
        <span className="portal-notice-icon">i</span>
        <div>
          <strong>Sample quote records</strong>
          <p>
            These example quotes demonstrate how estimates will appear in your
            account.
          </p>
        </div>
      </div>
      <section className="portal-panel portal-table-panel">
        <div className="portal-panel-heading portal-table-heading">
          <div>
            <span className="portal-section-kicker">ESTIMATES</span>
            <h2>
              Your quotes <span className="portal-count">{quotes.length}</span>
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
                  <th>DATE</th>
                  <th>AMOUNT</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((quote) => (
                  <tr key={quote.id}>
                    <td>
                      <strong>{quote.id}</strong>
                    </td>
                    <td>{quote.service}</td>
                    <td>{quote.date}</td>
                    <td className="portal-table-amount">
                      {money(quote.amount)}
                    </td>
                    <td>
                      <Status value={quote.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No quotes found"
            description="There are no quotes in this category."
          />
        )}
      </section>
    </div>
  );
}

function BookingsPage() {
  const [filter, setFilter] = useState("All");
  const filters = ["All", "Confirmed", "Pending", "Completed"];
  const visible = bookings.filter(
    (booking) => filter === "All" || booking.status === filter,
  );

  return (
    <div className="portal-page">
      <PageHeading
        eyebrow="YOUR ACCOUNT"
        title="My bookings"
        description="Keep track of upcoming appointments and previous services."
        action={
          <Link className="portal-primary-button" to="/contact">
            Request a service <span>↗</span>
          </Link>
        }
      />
      <div className="portal-preview-notice">
        <span className="portal-notice-icon">i</span>
        <div>
          <strong>Sample booking records</strong>
          <p>Appointment information shown here is demonstration data.</p>
        </div>
      </div>
      <section className="portal-panel portal-table-panel">
        <div className="portal-panel-heading portal-table-heading">
          <div>
            <span className="portal-section-kicker">APPOINTMENTS</span>
            <h2>
              All bookings{" "}
              <span className="portal-count">{visible.length}</span>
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
        <div className="portal-booking-list">
          {visible.map((booking) => (
            <article className="portal-booking-card" key={booking.id}>
              <div className="portal-booking-date">
                <span>{booking.date.split(" ")[0].slice(0, 3)}</span>
                <strong>{booking.date.split(" ")[1].replace(",", "")}</strong>
                <small>{booking.date.split(" ")[2]}</small>
              </div>
              <div className="portal-booking-main">
                <span className="portal-section-kicker">{booking.id}</span>
                <h3>{booking.service}</h3>
                <p>
                  {booking.time} <span>·</span> {booking.address}
                </p>
              </div>
              <div className="portal-booking-side">
                <Status value={booking.status} />
                <strong>{money(booking.amount)}</strong>
                <Link to={`/portal/bookings/${booking.id}`}>Details →</Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function BookingDetailsPage() {
  const { id } = useParams();
  const booking = bookings.find((item) => item.id === id);

  if (!booking)
    return (
      <div className="portal-page">
        <PageHeading
          eyebrow="APPOINTMENT"
          title="Booking not found"
          description="We couldn't find that sample booking."
        />
        <Link className="portal-text-link" to="/portal/bookings">
          ← Back to bookings
        </Link>
      </div>
    );

  return (
    <div className="portal-page">
      <Link className="portal-back-button" to="/portal/bookings">
        ← Back to bookings
      </Link>
      <PageHeading
        eyebrow="BOOKING DETAILS"
        title={booking.service}
        description={`Reference ${booking.id}`}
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
              <span>Service</span>
              <strong>{booking.service}</strong>
            </div>
            <div>
              <span>Date</span>
              <strong>{booking.date}</strong>
            </div>
            <div>
              <span>Time</span>
              <strong>{booking.time}</strong>
            </div>
            <div>
              <span>Service address</span>
              <strong>{booking.address}</strong>
            </div>
            <div>
              <span>Booking reference</span>
              <strong>{booking.id}</strong>
            </div>
          </div>
        </section>
        <section className="portal-panel portal-detail-summary">
          <span className="portal-section-kicker">ESTIMATED TOTAL</span>
          <strong>{money(booking.amount)}</strong>
          <p>
            Example booking total. Final charges may depend on the agreed
            service scope.
          </p>
          <Link to="/portal/invoices" className="portal-secondary-button">
            View invoices →
          </Link>
        </section>
      </div>
      <div className="portal-preview-notice">
        <span className="portal-notice-icon">i</span>
        <div>
          <strong>Demonstration booking</strong>
          <p>
            Rescheduling and cancellation will be connected to the live booking
            system in a later phase.
          </p>
        </div>
      </div>
    </div>
  );
}

function InvoicesPage() {
  const [selected, setSelected] = useState(null);
  const visibleInvoice = invoices.find((invoice) => invoice.id === selected);

  return (
    <div className="portal-page">
      <PageHeading
        eyebrow="YOUR ACCOUNT"
        title="My invoices"
        description="Review invoice totals, payment progress and outstanding balances."
      />
      <div className="portal-preview-notice">
        <span className="portal-notice-icon">i</span>
        <div>
          <strong>Sample invoice records</strong>
          <p>
            Payment information is illustrative. No payment can be made through
            this preview.
          </p>
        </div>
      </div>
      <div className="portal-invoice-summary">
        <article className="portal-panel">
          <span>Total invoiced</span>
          <strong>{money(565)}</strong>
          <small>Across 3 sample invoices</small>
        </article>
        <article className="portal-panel">
          <span>Amount paid</span>
          <strong className="portal-positive">{money(125)}</strong>
          <small>Example recorded payments</small>
        </article>
        <article className="portal-panel">
          <span>Outstanding</span>
          <strong>{money(440)}</strong>
          <small>Remaining sample balance</small>
        </article>
      </div>
      <section className="portal-panel portal-table-panel">
        <div className="portal-panel-heading">
          <div>
            <span className="portal-section-kicker">BILLING</span>
            <h2>Invoice history</h2>
          </div>
        </div>
        <div className="portal-table-wrap">
          <table className="portal-table">
            <thead>
              <tr>
                <th>INVOICE</th>
                <th>SERVICE</th>
                <th>ISSUED</th>
                <th>AMOUNT</th>
                <th>STATUS</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td>
                    <strong>{invoice.id}</strong>
                  </td>
                  <td>{invoice.service}</td>
                  <td>{invoice.date}</td>
                  <td className="portal-table-amount">
                    {money(invoice.amount)}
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
                <span className="portal-section-kicker">INVOICE DETAILS</span>
                <h2>{visibleInvoice.id}</h2>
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
                <span>Service</span>
                <strong>{visibleInvoice.service}</strong>
              </div>
              <div>
                <span>Issue date</span>
                <strong>{visibleInvoice.date}</strong>
              </div>
              <div>
                <span>Due date</span>
                <strong>{visibleInvoice.due}</strong>
              </div>
              <div>
                <span>Invoice total</span>
                <strong>{money(visibleInvoice.amount)}</strong>
              </div>
              <div>
                <span>Amount paid</span>
                <strong>{money(visibleInvoice.paid)}</strong>
              </div>
              <div>
                <span>Balance</span>
                <strong>
                  {money(visibleInvoice.amount - visibleInvoice.paid)}
                </strong>
              </div>
              <div>
                <span>Status</span>
                <Status value={visibleInvoice.status} />
              </div>
            </div>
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
    </div>
  );
}

function HistoryPage() {
  return (
    <div className="portal-page">
      <PageHeading
        eyebrow="YOUR ACCOUNT"
        title="Service history"
        description="A record of services completed for your property."
      />
      <div className="portal-preview-notice">
        <span className="portal-notice-icon">i</span>
        <div>
          <strong>Sample service history</strong>
          <p>This timeline uses demonstration records.</p>
        </div>
      </div>
      <section className="portal-panel">
        <div className="portal-panel-heading">
          <div>
            <span className="portal-section-kicker">COMPLETED WORK</span>
            <h2>Your service timeline</h2>
          </div>
          <span className="portal-count">1 service</span>
        </div>
        <div className="portal-history-item">
          <div className="portal-history-marker">✓</div>
          <div className="portal-history-content">
            <span className="portal-section-kicker">NOVEMBER 15, 2026</span>
            <h3>Patio pressure washing</h3>
            <p>Completed service at 125 Oak Street, Springfield.</p>
            <div className="portal-history-meta">
              <Status value="Completed" />
              <strong>{money(125)}</strong>
              <span>BK-2026-003</span>
            </div>
          </div>
        </div>
        <EmptyState
          title="More history will appear here"
          description="Completed services will be added to your timeline as your account grows."
        />
      </section>
    </div>
  );
}

function SettingsPage() {
  const [form, setForm] = useState({
    firstName: "Michael",
    lastName: "Anderson",
    email: "michael@example.com",
    phone: "(555) 010-2040",
    address: "125 Oak Street, Springfield",
  });
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [smsUpdates, setSmsUpdates] = useState(false);
  const [saved, setSaved] = useState(false);

  const update = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    setSaved(false);
  };

  const submit = (event) => {
    event.preventDefault();
    setSaved(true);
  };

  return (
    <div className="portal-page">
      <PageHeading
        eyebrow="YOUR ACCOUNT"
        title="Account settings"
        description="Manage your contact information and communication preferences."
      />
      <div className="portal-preview-notice">
        <span className="portal-notice-icon">i</span>
        <div>
          <strong>Local preview settings</strong>
          <p>
            Changes are held in this page's temporary state and won't update a
            live customer account.
          </p>
        </div>
      </div>
      <form className="portal-panel portal-settings-form" onSubmit={submit}>
        <div className="portal-panel-heading">
          <div>
            <span className="portal-section-kicker">PERSONAL INFORMATION</span>
            <h2>Your profile</h2>
          </div>
          <span className="portal-avatar">MA</span>
        </div>
        <div className="portal-settings-grid">
          <label>
            First name
            <input
              name="firstName"
              value={form.firstName}
              onChange={update}
              required
            />
          </label>
          <label>
            Last name
            <input
              name="lastName"
              value={form.lastName}
              onChange={update}
              required
            />
          </label>
          <label>
            Email address
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={update}
              required
            />
          </label>
          <label>
            Phone number
            <input name="phone" value={form.phone} onChange={update} />
          </label>
          <label className="portal-settings-full">
            Service address
            <input name="address" value={form.address} onChange={update} />
          </label>
        </div>
        <div className="portal-settings-divider" />
        <div className="portal-settings-section-heading">
          <div>
            <span className="portal-section-kicker">PREFERENCES</span>
            <h2>Notifications</h2>
            <p>Choose which updates you would like to receive.</p>
          </div>
        </div>
        <label className="portal-toggle-row">
          <span>
            <strong>Email notifications</strong>
            <small>
              Receive quotes, invoices and appointment updates by email.
            </small>
          </span>
          <input
            type="checkbox"
            checked={emailUpdates}
            onChange={(event) => setEmailUpdates(event.target.checked)}
          />
        </label>
        <label className="portal-toggle-row">
          <span>
            <strong>SMS notifications</strong>
            <small>Receive appointment reminders by text message.</small>
          </span>
          <input
            type="checkbox"
            checked={smsUpdates}
            onChange={(event) => setSmsUpdates(event.target.checked)}
          />
        </label>
        <div className="portal-settings-actions">
          {saved && (
            <span className="portal-save-confirmation">
              Preview changes saved on this page.
            </span>
          )}
          <button className="portal-primary-button" type="submit">
            Save changes <span>→</span>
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
