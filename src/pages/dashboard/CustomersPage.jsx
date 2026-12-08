import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../utils/apiRequest";
import DashboardModalOverlay from "../../components/common/DashboardModalOverlay.jsx";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  address: "",
  type: "Residential",
  status: "Lead",
  notes: "",
};

const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function displayDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function customerCode(customer) {
  return customer.customerCode || customer.id;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [pageError, setPageError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const result = await apiRequest("/customers");
      setCustomers(result.data.customers || []);
    } catch (requestError) {
      setPageError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return customers.filter((customer) => {
      const matchesSearch =
        !query ||
        [
          customer.name,
          customer.email,
          customer.phone,
          customer.address,
          customerCode(customer),
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(query),
        );

      const matchesStatus =
        statusFilter === "All" || customer.status === statusFilter;

      const matchesType = typeFilter === "All" || customer.type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [customers, search, statusFilter, typeFilter]);

  const activeCount = customers.filter(
    (customer) => customer.status === "Active",
  ).length;

  const leadCount = customers.filter(
    (customer) => customer.status === "Lead",
  ).length;

  const totalRevenue = customers.reduce(
    (sum, customer) => sum + Number(customer.spent || 0),
    0,
  );

  function openCreate() {
    setEditing(null);
    setSelected(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  }

  function openEdit(customer) {
    setEditing(customer.id);
    setForm({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address || "",
      type: customer.type || "Residential",
      status: customer.status || "Lead",
      notes: customer.notes || "",
    });
    setSelected(null);
    setError("");
    setModalOpen(true);
  }

  async function saveCustomer(event) {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.phone.trim()) {
      setError("Customer name and phone number are required.");
      return;
    }

    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      setError("Enter a valid email address.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      email: form.email.trim() || null,
      phone: form.phone.trim(),
      address: form.address.trim(),
      type: form.type,
      status: form.status,
      notes: form.notes.trim(),
    };

    setSaving(true);

    try {
      if (editing) {
        const result = await apiRequest(`/customers/${editing}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });

        const updated = result.data.customer;

        setCustomers((current) =>
          current.map((customer) =>
            customer.id === editing ? updated : customer,
          ),
        );
      } else {
        const result = await apiRequest("/customers", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setCustomers((current) => [result.data.customer, ...current]);
      }

      setModalOpen(false);
      setSelected(null);
      setEditing(null);
      setForm(emptyForm);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deactivateCustomer(customer) {
    if (
      customer.status === "Inactive" ||
      !window.confirm(
        `Deactivate ${customer.name}? Their customer record and service history will be retained.`,
      )
    ) {
      return;
    }

    setPageError("");

    try {
      await apiRequest(`/customers/${customer.id}`, {
        method: "DELETE",
      });

      setCustomers((current) =>
        current.map((item) =>
          item.id === customer.id ? { ...item, status: "Inactive" } : item,
        ),
      );

      setSelected(null);
    } catch (requestError) {
      setPageError(requestError.message);
    }
  }

  return (
    <div className="crm-page">
      <div className="crm-heading">
        <div>
          <span className="crm-eyebrow">CUSTOMER RELATIONSHIPS</span>
          <h1>Customers</h1>
          <p>Manage customer records, relationships and service history.</p>
        </div>

        <button className="crm-primary-button" onClick={openCreate}>
          <span>+</span> Add customer
        </button>
      </div>

      {pageError && (
        <div className="crm-form-error" role="alert">
          {pageError}
          <button onClick={loadCustomers}>Retry</button>
        </div>
      )}

      <section className="crm-stats">
        <article className="crm-stat">
          <span>Total customers</span>
          <strong>{customers.length}</strong>
          <small>All customer records</small>
        </article>
        <article className="crm-stat">
          <span>Active customers</span>
          <strong>{activeCount}</strong>
          <small>Currently active</small>
        </article>
        <article className="crm-stat">
          <span>Potential customers</span>
          <strong>{leadCount}</strong>
          <small>Leads awaiting conversion</small>
        </article>
        <article className="crm-stat">
          <span>Customer revenue</span>
          <strong>{money(totalRevenue)}</strong>
          <small>Recorded invoice payments</small>
        </article>
      </section>

      <section className="crm-directory">
        <div className="crm-directory-heading">
          <div>
            <h2>Customer directory</h2>
            <p>Search, filter and manage your customer records.</p>
          </div>
          <span className="crm-result-count">
            {filteredCustomers.length} records
          </span>
        </div>

        <div className="crm-toolbar">
          <label className="crm-search">
            <span>⌕</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, phone or ID..."
              aria-label="Search customers"
            />
          </label>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by customer status"
          >
            <option value="All">All statuses</option>
            <option value="Active">Active</option>
            <option value="Lead">Lead</option>
            <option value="Inactive">Inactive</option>
          </select>

          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            aria-label="Filter by customer type"
          >
            <option value="All">All types</option>
            <option value="Residential">Residential</option>
            <option value="Commercial">Commercial</option>
          </select>
        </div>

        <div className="crm-table-wrap">
          {loading ? (
            <div className="crm-empty">
              <strong>Loading customers...</strong>
              <p>Retrieving customer records from the database.</p>
            </div>
          ) : (
            <>
              <table className="crm-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Contact</th>
                    <th>Type</th>
                    <th>Jobs</th>
                    <th>Total spent</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.map((customer) => (
                    <tr key={customer.id}>
                      <td>
                        <button
                          className="crm-customer-cell"
                          onClick={() => setSelected(customer)}
                        >
                          <span className="crm-avatar">
                            {initials(customer.name)}
                          </span>
                          <span>
                            <strong>{customer.name}</strong>
                            <small>{customerCode(customer)}</small>
                          </span>
                        </button>
                      </td>
                      <td>
                        <div className="crm-contact-cell">
                          <span>{customer.email || "No email provided"}</span>
                          <small>{customer.phone}</small>
                        </div>
                      </td>
                      <td>{customer.type}</td>
                      <td>{customer.jobs || 0}</td>
                      <td className="crm-money">{money(customer.spent)}</td>
                      <td>
                        <span
                          className={`crm-status crm-status--${String(customer.status || "lead").toLowerCase()}`}
                        >
                          {customer.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="crm-row-action"
                          onClick={() => setSelected(customer)}
                          aria-label={`View ${customer.name}`}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredCustomers.length === 0 && (
                <div className="crm-empty">
                  <span>⌕</span>
                  <strong>No customers found</strong>
                  <p>
                    {customers.length
                      ? "Try changing your search or filters."
                      : "Add your first customer to get started."}
                  </p>
                  <button
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("All");
                      setTypeFilter("All");
                    }}
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {selected && (
        <DashboardModalOverlay
          className="crm-overlay"
          onClose={() => setSelected(null)}
        >
          <aside
            className="crm-detail-panel"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="crm-detail-top">
              <span>Customer profile</span>
            </div>

            <div className="crm-profile">
              <span className="crm-profile-avatar">
                {initials(selected.name)}
              </span>
              <h2>{selected.name}</h2>
              <span
                className={`crm-status crm-status--${String(selected.status || "lead").toLowerCase()}`}
              >
                {selected.status}
              </span>
              <small>{customerCode(selected)}</small>
            </div>

            <div className="crm-detail-actions">
              <button onClick={() => openEdit(selected)}>Edit customer</button>
              {selected.status !== "Inactive" && (
                <button
                  className="crm-delete-button"
                  onClick={() => deactivateCustomer(selected)}
                >
                  Deactivate
                </button>
              )}
            </div>

            <div className="crm-detail-section">
              <h3>Contact information</h3>
              <div>
                <small>Email</small>
                <strong>{selected.email || "Not provided"}</strong>
              </div>
              <div>
                <small>Phone</small>
                <strong>{selected.phone || "Not provided"}</strong>
              </div>
              <div>
                <small>Address</small>
                <strong>{selected.address || "Not provided"}</strong>
              </div>
            </div>

            <div className="crm-detail-section">
              <h3>Customer overview</h3>
              <div>
                <small>Customer type</small>
                <strong>{selected.type}</strong>
              </div>
              <div>
                <small>Customer since</small>
                <strong>
                  {displayDate(selected.joined || selected.createdAt)}
                </strong>
              </div>
              <div>
                <small>Completed jobs</small>
                <strong>{selected.jobs || 0}</strong>
              </div>
              <div>
                <small>Total spent</small>
                <strong>{money(selected.spent)}</strong>
              </div>
            </div>

            <div className="crm-detail-section">
              <h3>Service history</h3>
              {Array.isArray(selected.services) && selected.services.length ? (
                selected.services.map((service) => (
                  <div className="crm-service-item" key={service}>
                    <span>✓</span>
                    {service}
                  </div>
                ))
              ) : (
                <p className="crm-no-history">No recorded services yet.</p>
              )}
            </div>

            <div className="crm-detail-section">
              <h3>Internal notes</h3>
              <p className="crm-notes">
                {selected.notes || "No notes have been added."}
              </p>
            </div>
          </aside>
        </DashboardModalOverlay>
      )}

      {modalOpen && (
        <DashboardModalOverlay
          className="crm-overlay"
          onClose={() => !saving && setModalOpen(false)}
          closeDisabled={saving}
        >
          <section
            className="crm-form-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="crm-modal-heading">
              <div>
                <span className="crm-eyebrow">CUSTOMER RECORD</span>
                <h2>{editing ? "Edit customer" : "Add customer"}</h2>
                <p>Enter the customer's contact and account details.</p>
              </div>
            </div>

            <form onSubmit={saveCustomer}>
              <label>
                Full name *
                <input
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="e.g. Alex Morgan"
                  required
                />
              </label>

              <div className="crm-form-grid">
                <label>
                  Email address
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) =>
                      setForm({ ...form, email: event.target.value })
                    }
                    placeholder="alex@example.com"
                  />
                </label>
                <label>
                  Phone number *
                  <input
                    value={form.phone}
                    onChange={(event) =>
                      setForm({ ...form, phone: event.target.value })
                    }
                    placeholder="+1 555 000 0000"
                    required
                  />
                </label>
              </div>

              <label>
                Service address
                <input
                  value={form.address}
                  onChange={(event) =>
                    setForm({ ...form, address: event.target.value })
                  }
                  placeholder="Street, city, state"
                />
              </label>

              <div className="crm-form-grid">
                <label>
                  Customer type
                  <select
                    value={form.type}
                    onChange={(event) =>
                      setForm({ ...form, type: event.target.value })
                    }
                  >
                    <option>Residential</option>
                    <option>Commercial</option>
                  </select>
                </label>
                <label>
                  Status
                  <select
                    value={form.status}
                    onChange={(event) =>
                      setForm({ ...form, status: event.target.value })
                    }
                  >
                    <option>Lead</option>
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </label>
              </div>

              <label>
                Internal notes
                <textarea
                  rows="3"
                  value={form.notes}
                  onChange={(event) =>
                    setForm({ ...form, notes: event.target.value })
                  }
                  placeholder="Preferences, access instructions, follow-up notes..."
                />
              </label>

              {error && (
                <p className="crm-form-error" role="alert">
                  {error}
                </p>
              )}

              <div className="crm-form-actions">
                <button
                  type="button"
                  className="crm-cancel-button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  className="crm-primary-button"
                  type="submit"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editing
                      ? "Save changes"
                      : "Create customer"}
                </button>
              </div>
            </form>
          </section>
        </DashboardModalOverlay>
      )}
    </div>
  );
}
