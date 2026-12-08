import { useState } from "react";
import { Link } from "react-router-dom";
import { useDashboardNotifications } from "../../features/notifications/NotificationContext.jsx";
import { formatNotificationDate } from "../../features/notifications/components/NotificationRecord.jsx";

const stats = [
  {
    label: "Total revenue",
    value: "$12,840",
    change: "+12.8%",
    note: "vs. previous period",
    icon: "$",
    tone: "blue",
  },
  {
    label: "Jobs completed",
    value: "48",
    change: "+8.4%",
    note: "vs. previous period",
    icon: "JOB",
    tone: "green",
  },
  {
    label: "Pending quotes",
    value: "12",
    change: "4 new",
    note: "awaiting response",
    icon: "Q",
    tone: "purple",
  },
  {
    label: "Active customers",
    value: "86",
    change: "+6.2%",
    note: "vs. previous period",
    icon: "CUS",
    tone: "cyan",
  },
];

const revenueData = {
  "7 days": {
    total: "$12,840.00",
    change: "+12.8%",
    values: [
      { day: "Mon", value: 42 },
      { day: "Tue", value: 65 },
      { day: "Wed", value: 48 },
      { day: "Thu", value: 82 },
      { day: "Fri", value: 58 },
      { day: "Sat", value: 94 },
      { day: "Sun", value: 72 },
    ],
  },
  "30 days": {
    total: "$48,290.00",
    change: "+9.4%",
    values: [
      { day: "W1", value: 55 },
      { day: "W2", value: 72 },
      { day: "W3", value: 48 },
      { day: "W4", value: 91 },
    ],
  },
  "90 days": {
    total: "$136,750.00",
    change: "+16.2%",
    values: [
      { day: "Oct", value: 52 },
      { day: "Nov", value: 76 },
      { day: "Dec", value: 94 },
    ],
  },
};

const jobs = [
  {
    customer: "Michael Anderson",
    service: "Driveway cleaning",
    time: "09:00 AM",
    status: "In progress",
    initials: "MA",
    color: "blue",
  },
  {
    customer: "Sarah Mitchell",
    service: "House washing",
    time: "11:30 AM",
    status: "Upcoming",
    initials: "SM",
    color: "purple",
  },
  {
    customer: "James Wilson",
    service: "Roof cleaning",
    time: "02:00 PM",
    status: "Upcoming",
    initials: "JW",
    color: "green",
  },
  {
    customer: "Emily Davis",
    service: "Patio cleaning",
    time: "04:30 PM",
    status: "Upcoming",
    initials: "ED",
    color: "orange",
  },
];

function SectionHeading({ title, action, to }) {
  return (
    <div className="overview-section-heading">
      <h2>{title}</h2>
      {action && (
        <Link to={to}>
          {action} <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}

export default function DashboardHome() {
  const [period, setPeriod] = useState("7 days");
  const { notifications } = useDashboardNotifications();
  const chart = revenueData[period];
  const recentNotifications = notifications
    .filter((item) => !item.deletedAt && !item.archivedAt)
    .slice(0, 4);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  return (
    <main className="overview">
      <header className="overview-heading">
        <div>
          <span className="eyebrow">{today.toUpperCase()}</span>
          <h1>
            {greeting}
            <span className="overview-heading-accent">.</span>
          </h1>
          <p>Here's what's happening with your business today.</p>
        </div>
        <div className="overview-heading-actions">
          <Link
            className="overview-button overview-button--secondary"
            to="/dashboard/calendar"
          >
            View calendar
          </Link>
          <Link
            className="overview-button overview-button--primary"
            to="/dashboard/quotes"
          >
            <span aria-hidden="true">+</span> New quote
          </Link>
        </div>
      </header>

      <div className="overview-demo-notice">
        <span className="overview-notice-icon">i</span>
        <p>
          <strong>Preview workspace</strong>
          <span>
            {" "}
            You're viewing sample business data. Connect the backend to use live
            records.
          </span>
        </p>
      </div>

      <section className="overview-stats" aria-label="Business statistics">
        {stats.map((stat) => (
          <article className="overview-stat" key={stat.label}>
            <div className="overview-stat-top">
              <span>{stat.label}</span>
              <span
                className={`overview-stat-icon overview-stat-icon--${stat.tone}`}
              >
                {stat.icon}
              </span>
            </div>
            <strong className="overview-stat-value">{stat.value}</strong>
            <div className="overview-stat-bottom">
              <span className="overview-stat-change">{stat.change}</span>
              <span>{stat.note}</span>
            </div>
          </article>
        ))}
      </section>

      <section className="overview-main-grid">
        <article className="overview-panel overview-revenue">
          <div className="overview-panel-heading">
            <div>
              <span className="overview-muted-label">REVENUE OVERVIEW</span>
              <h2>{chart.total}</h2>
              <p>
                <span className="overview-positive">↑ {chart.change}</span>{" "}
                compared with the previous period
              </p>
            </div>
            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              aria-label="Revenue period"
            >
              <option>7 days</option>
              <option>30 days</option>
              <option>90 days</option>
            </select>
          </div>

          <div
            className={`overview-chart overview-chart--${period.replace(" ", "-")}`}
            aria-label={`Illustrative revenue chart for ${period}`}
          >
            {chart.values.map((item) => (
              <div className="overview-chart-column" key={item.day}>
                <div className="overview-chart-track">
                  <div
                    className="overview-chart-bar"
                    style={{ height: `${item.value}%` }}
                  />
                </div>
                <span>{item.day}</span>
              </div>
            ))}
          </div>
          <p className="overview-chart-footnote">
            Illustrative revenue activity · Sample data
          </p>
        </article>

        <article className="overview-panel overview-summary">
          <SectionHeading title="Today's summary" />
          <div className="overview-summary-list">
            <div>
              <span>Scheduled jobs</span>
              <strong>8</strong>
            </div>
            <div>
              <span>Completed jobs</span>
              <strong>3</strong>
            </div>
            <div>
              <span>Quotes to review</span>
              <strong>5</strong>
            </div>
            <div>
              <span>Outstanding invoices</span>
              <strong>7</strong>
            </div>
          </div>
          <Link className="overview-summary-link" to="/dashboard/analytics">
            View business analytics <span aria-hidden="true">→</span>
          </Link>
        </article>
      </section>

      <section className="overview-bottom-grid">
        <article className="overview-panel">
          <SectionHeading
            title="Upcoming jobs"
            action="View all"
            to="/dashboard/bookings"
          />
          <div className="overview-jobs">
            {jobs.map((job) => (
              <div className="overview-job" key={job.customer}>
                <div
                  className={`overview-avatar overview-avatar--${job.color}`}
                >
                  {job.initials}
                </div>
                <div className="overview-job-info">
                  <strong>{job.customer}</strong>
                  <span>{job.service}</span>
                </div>
                <div className="overview-job-meta">
                  <strong>{job.time}</strong>
                  <span
                    className={`overview-status overview-status--${job.status === "In progress" ? "active" : "upcoming"}`}
                  >
                    {job.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="overview-panel">
          <SectionHeading title="Recent notifications" />
          <div className="overview-activity">
            {recentNotifications.length ? (
              recentNotifications.map((item) => (
                <div className="overview-activity-item" key={item.id}>
                  <span className="overview-activity-icon">
                    {item.category.slice(0, 1).toUpperCase()}
                  </span>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.message}</p>
                    <span>{formatNotificationDate(item.createdAt)}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="overview-activity-empty">
                New workspace notifications will appear here.
              </p>
            )}
          </div>
        </article>
      </section>
    </main>
  );
}
