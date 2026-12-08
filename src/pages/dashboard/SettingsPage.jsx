import { useState } from "react";
import NotificationRecycleBin from "../../features/notifications/components/NotificationRecycleBin.jsx";
import DashboardModalOverlay from "../../components/common/DashboardModalOverlay.jsx";

const initialSettings = {
  businessName: "JB's Power Washing, LLC",
  email: "",
  phone: "412-973-5920",
  address: "5831 Forward Ave",
  city: "Pittsburgh",
  state: "Pennsylvania",
  zip: "15217",
  timezone: "America/New_York",
  currency: "USD",
  dateFormat: "MM/DD/YYYY",
  weekStarts: "Sunday",
  defaultDuration: "120",
  bookingBuffer: "30",
  quoteValidity: "14",
  taxRate: "0",
  emailNotifications: true,
  bookingNotifications: true,
  paymentNotifications: true,
  marketingNotifications: false,
  weeklySummary: true,
  twoFactor: false,
  sessionAlerts: true,
};

const tabs = [
  ["business", "Business profile", "01"],
  ["regional", "Regional preferences", "02"],
  ["bookings", "Booking defaults", "03"],
  ["notifications", "Notifications", "04"],
  ["security", "Security", "05"],
  ["recycleBin", "Recycle Bin", "06"],
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("business");
  const [settings, setSettings] = useState(initialSettings);
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  function update(name, value) {
    setSettings((current) => ({ ...current, [name]: value }));
    setSaved(false);
  }

  function saveSettings(event) {
    event.preventDefault();
    setSaved(true);
  }

  function resetSettings() {
    setSettings(initialSettings);
    setSaved(false);
    setConfirmReset(false);
  }

  function field(name, label, options = {}) {
    return (
      <label className="settings-field" key={name}>
        <span>{label}</span>
        <input
          type={options.type || "text"}
          value={settings[name]}
          onChange={(event) => update(name, event.target.value)}
          placeholder={options.placeholder || ""}
          min={options.min}
          max={options.max}
        />
        {options.help && <small>{options.help}</small>}
      </label>
    );
  }

  function selectField(name, label, options, help) {
    return (
      <label className="settings-field" key={name}>
        <span>{label}</span>
        <select
          value={settings[name]}
          onChange={(event) => update(name, event.target.value)}
        >
          {options.map(([value, text]) => (
            <option value={value} key={value}>
              {text}
            </option>
          ))}
        </select>
        {help && <small>{help}</small>}
      </label>
    );
  }

  function toggleField(name, title, description) {
    return (
      <div className="settings-toggle-row" key={name}>
        <div>
          <strong>{title}</strong>
          <p>{description}</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={settings[name]}
          className={`settings-switch ${settings[name] ? "is-on" : ""}`}
          onClick={() => update(name, !settings[name])}
        >
          <span />
        </button>
      </div>
    );
  }

  return (
    <section className="workspace-settings-page">
      <header className="settings-page-heading">
        <div>
          <span className="ops-eyebrow">WORKSPACE CONFIGURATION</span>
          <h1>Settings</h1>
          <p>
            Manage your business profile, workspace preferences and operational
            defaults.
          </p>
        </div>
        <div className="settings-heading-status">
          <span className="settings-status-dot" />
          Local preview
        </div>
      </header>

      <div className="settings-preview-notice">
        <span>i</span>
        <div>
          <strong>Configuration preview</strong>
          <p>
            Business preferences remain local preview values. Notifications
            and the Recycle Bin are stored with your authenticated workspace
            account.
          </p>
        </div>
      </div>

      {saved && (
        <div className="settings-saved-message" role="status">
          <span>✓</span> Settings updated in this session.
        </div>
      )}

      <div className="settings-layout">
        <aside className="settings-navigation">
          <div className="settings-navigation-heading">
            <strong>Configuration</strong>
            <span>WORKSPACE</span>
          </div>
          {tabs.map(([id, label, number]) => (
            <button
              type="button"
              key={id}
              className={`settings-tab ${activeTab === id ? "is-active" : ""}`}
              onClick={() => setActiveTab(id)}
            >
              <span className="settings-tab-number">{number}</span>
              <span>{label}</span>
              {activeTab === id && <span className="settings-tab-indicator" />}
            </button>
          ))}
          <div className="settings-navigation-footer">
            <span className="settings-navigation-avatar">JB</span>
            <div>
              <strong>JB's Workspace</strong>
              <small>Business administrator</small>
            </div>
          </div>
        </aside>

        {activeTab === "recycleBin" ? (
          <NotificationRecycleBin />
        ) : (
        <form className="settings-panel" onSubmit={saveSettings}>
          {activeTab === "business" && (
            <>
              <div className="settings-panel-heading">
                <div>
                  <span>01 / BUSINESS IDENTITY</span>
                  <h2>Business profile</h2>
                  <p>
                    Keep your business details consistent across your workspace.
                  </p>
                </div>
                <div className="settings-panel-icon">⌂</div>
              </div>

              <div className="settings-profile-card">
                <div className="settings-business-mark">JB</div>
                <div>
                  <strong>
                    {settings.businessName || "Your business name"}
                  </strong>
                  <span>Business workspace</span>
                </div>
                <span className="settings-profile-badge">Profile</span>
              </div>

              <div className="settings-form-section">
                <h3>Business information</h3>
                <p>Basic information used to identify your business.</p>
                <div className="settings-form-grid">
                  {field("businessName", "Business name")}
                  {field("email", "Business email", {
                    type: "email",
                    placeholder: "hello@example.com",
                  })}
                  {field("phone", "Business phone")}
                </div>
              </div>

              <div className="settings-form-section">
                <h3>Business address</h3>
                <p>Your primary business location.</p>
                <div className="settings-form-grid">
                  {field("address", "Street address")}
                  {field("city", "City")}
                  {field("state", "State")}
                  {field("zip", "ZIP code")}
                </div>
              </div>
            </>
          )}

          {activeTab === "regional" && (
            <>
              <div className="settings-panel-heading">
                <div>
                  <span>02 / LOCALISATION</span>
                  <h2>Regional preferences</h2>
                  <p>
                    Control how dates, times and monetary values are displayed.
                  </p>
                </div>
                <div className="settings-panel-icon">◎</div>
              </div>
              <div className="settings-form-section">
                <h3>Location and time</h3>
                <p>Used for scheduling and date-related displays.</p>
                <div className="settings-form-grid">
                  {selectField("timezone", "Time zone", [
                    ["America/New_York", "Eastern Time — New York"],
                    ["America/Chicago", "Central Time — Chicago"],
                    ["America/Denver", "Mountain Time — Denver"],
                    ["America/Los_Angeles", "Pacific Time — Los Angeles"],
                    ["UTC", "Coordinated Universal Time"],
                  ])}
                  {selectField("weekStarts", "Week starts on", [
                    ["Sunday", "Sunday"],
                    ["Monday", "Monday"],
                  ])}
                </div>
              </div>
              <div className="settings-form-section">
                <h3>Display formats</h3>
                <p>Choose the formats used throughout your workspace.</p>
                <div className="settings-form-grid">
                  {selectField("currency", "Currency", [
                    ["USD", "USD — US Dollar ($)"],
                    ["GBP", "GBP — British Pound (£)"],
                    ["EUR", "EUR — Euro (€)"],
                    ["KES", "KES — Kenyan Shilling"],
                  ])}
                  {selectField("dateFormat", "Date format", [
                    ["MM/DD/YYYY", "MM/DD/YYYY"],
                    ["DD/MM/YYYY", "DD/MM/YYYY"],
                    ["YYYY-MM-DD", "YYYY-MM-DD"],
                  ])}
                </div>
              </div>
            </>
          )}

          {activeTab === "bookings" && (
            <>
              <div className="settings-panel-heading">
                <div>
                  <span>03 / SERVICE OPERATIONS</span>
                  <h2>Booking defaults</h2>
                  <p>
                    Set default values to help keep your booking workflow
                    consistent.
                  </p>
                </div>
                <div className="settings-panel-icon">▦</div>
              </div>
              <div className="settings-form-section">
                <h3>Appointment scheduling</h3>
                <p>These values are defaults for future booking workflows.</p>
                <div className="settings-form-grid">
                  {field(
                    "defaultDuration",
                    "Default appointment duration (minutes)",
                    { type: "number", min: "15" },
                  )}
                  {field("bookingBuffer", "Buffer between bookings (minutes)", {
                    type: "number",
                    min: "0",
                  })}
                  {field("quoteValidity", "Quote validity (days)", {
                    type: "number",
                    min: "1",
                  })}
                  {field("taxRate", "Default tax rate (%)", {
                    type: "number",
                    min: "0",
                    max: "100",
                  })}
                </div>
              </div>
              <div className="settings-information-card">
                <span>i</span>
                <div>
                  <strong>Operational defaults</strong>
                  <p>
                    These preferences won't modify existing bookings, invoices
                    or quotes. They are configuration values for future backend
                    integration.
                  </p>
                </div>
              </div>
            </>
          )}

          {activeTab === "notifications" && (
            <>
              <div className="settings-panel-heading">
                <div>
                  <span>04 / COMMUNICATION</span>
                  <h2>Notifications</h2>
                  <p>
                    Choose which workspace events you'd like to receive
                    notifications about.
                  </p>
                </div>
                <div className="settings-panel-icon">♧</div>
              </div>
              <div className="settings-form-section">
                <h3>Workspace updates</h3>
                <p>Notification preferences for business activity.</p>
                <div className="settings-toggle-list">
                  {toggleField(
                    "emailNotifications",
                    "Email notifications",
                    "Allow email notifications when an email service is connected.",
                  )}
                  {toggleField(
                    "bookingNotifications",
                    "Booking activity",
                    "Updates when bookings are created or changed.",
                  )}
                  {toggleField(
                    "paymentNotifications",
                    "Payment activity",
                    "Updates about recorded payments and invoice balances.",
                  )}
                  {toggleField(
                    "marketingNotifications",
                    "Marketing updates",
                    "Updates about campaigns and customer outreach.",
                  )}
                  {toggleField(
                    "weeklySummary",
                    "Weekly summary",
                    "A weekly overview of workspace activity.",
                  )}
                </div>
              </div>
              <div className="settings-information-card">
                <span>i</span>
                <div>
                  <strong>Delivery is not connected</strong>
                  <p>
                    These preferences are interactive, but no emails or push
                    notifications are sent in this preview.
                  </p>
                </div>
              </div>
            </>
          )}

          {activeTab === "security" && (
            <>
              <div className="settings-panel-heading">
                <div>
                  <span>05 / ACCOUNT PROTECTION</span>
                  <h2>Security</h2>
                  <p>Review security-related preferences for the workspace.</p>
                </div>
                <div className="settings-panel-icon">◇</div>
              </div>
              <div className="settings-security-card">
                <div className="settings-security-icon">✓</div>
                <div>
                  <strong>Preview workspace</strong>
                  <p>
                    Authentication and account security services have not yet
                    been connected.
                  </p>
                </div>
                <span>Preview</span>
              </div>
              <div className="settings-form-section">
                <h3>Security preferences</h3>
                <p>
                  Choose the security features intended for the connected
                  account system.
                </p>
                <div className="settings-toggle-list">
                  {toggleField(
                    "twoFactor",
                    "Two-factor authentication",
                    "Require an additional verification step when signing in, once authentication is connected.",
                  )}
                  {toggleField(
                    "sessionAlerts",
                    "New session alerts",
                    "Receive an alert when a new device signs into the account, once supported.",
                  )}
                </div>
              </div>
              <div className="settings-information-card">
                <span>!</span>
                <div>
                  <strong>Security controls are not active yet</strong>
                  <p>
                    Changing these switches does not enable authentication
                    protection. A real authentication provider and server-side
                    enforcement are required.
                  </p>
                </div>
              </div>
            </>
          )}

          <div className="settings-panel-footer">
            <button
              type="button"
              className="ops-secondary-button"
              onClick={() => setConfirmReset(true)}
            >
              Reset section
            </button>
            <div>
              <span>Changes are local to this session</span>
              <button type="submit" className="ops-primary-button">
                Save settings
              </button>
            </div>
          </div>
        </form>
        )}
      </div>

      {confirmReset && (
        <DashboardModalOverlay
          className="settings-reset-overlay"
          onClose={() => setConfirmReset(false)}
        >
          <div className="settings-reset-dialog">
            <span className="settings-reset-icon">↺</span>
            <h2>Reset settings?</h2>
            <p>
              This restores all settings to their original preview values. Your
              changes in this session will be lost.
            </p>
            <div>
              <button
                type="button"
                className="ops-secondary-button"
                onClick={() => setConfirmReset(false)}
              >
                Keep changes
              </button>
              <button
                type="button"
                className="ops-primary-button"
                onClick={resetSettings}
              >
                Reset settings
              </button>
            </div>
          </div>
        </DashboardModalOverlay>
      )}
    </section>
  );
}
