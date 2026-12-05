import { useMemo, useState } from "react";

const initialCustomers = [
  {
    id: "CUS-001",
    name: "Michael Anderson",
    email: "michael@example.com",
    phone: "+1 (555) 012-4831",
    address: "124 Oak Street, Austin, TX",
    type: "Residential",
    status: "Active",
    jobs: 8,
    spent: 1240,
    joined: "Oct 12, 2026",
    notes: "Prefers morning appointments.",
    services: ["Driveway cleaning", "House washing", "Patio cleaning"],
  },
  {
    id: "CUS-002",
    name: "Sarah Mitchell",
    email: "sarah@example.com",
    phone: "+1 (555) 019-2240",
    address: "82 Lakeview Drive, Austin, TX",
    type: "Residential",
    status: "Active",
    jobs: 5,
    spent: 875,
    joined: "Oct 18, 2026",
    notes: "Interested in recurring exterior cleaning.",
    services: ["House washing", "Window cleaning"],
  },
  {
    id: "CUS-003",
    name: "James Wilson",
    email: "james@example.com",
    phone: "+1 (555) 016-8302",
    address: "450 Commerce Avenue, Austin, TX",
    type: "Commercial",
    status: "Active",
    jobs: 12,
    spent: 3480,
    joined: "Sep 03, 2026",
    notes: "Commercial property customer.",
    services: ["Roof cleaning", "Parking area cleaning"],
  },
  {
    id: "CUS-004",
    name: "Emily Davis",
    email: "emily@example.com",
    phone: "+1 (555) 014-9912",
    address: "19 Willow Lane, Austin, TX",
    type: "Residential",
    status: "Lead",
    jobs: 0,
    spent: 0,
    joined: "Nov 28, 2026",
    notes: "Requested a quote but has not booked yet.",
    services: [],
  },
  {
    id: "CUS-005",
    name: "Robert Taylor",
    email: "robert@example.com",
    phone: "+1 (555) 018-7721",
    address: "600 Market Street, Austin, TX",
    type: "Commercial",
    status: "Active",
    jobs: 16,
    spent: 5260,
    joined: "Aug 21, 2026",
    notes: "Manages multiple commercial properties.",
    services: ["Building washing", "Concrete cleaning"],
  },
  {
    id: "CUS-006",
    name: "Olivia Brown",
    email: "olivia@example.com",
    phone: "+1 (555) 011-6723",
    address: "37 Pine Court, Austin, TX",
    type: "Residential",
    status: "Inactive",
    jobs: 2,
    spent: 310,
    joined: "Jul 14, 2026",
    notes: "",
    services: ["Driveway cleaning"],
  },
];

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
  }).format(value);

function initials(name) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState(initialCustomers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");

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
          customer.id,
        ].some((value) => value.toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "All" || customer.status === statusFilter;

      const matchesType = typeFilter === "All" || customer.type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [customers, search, statusFilter, typeFilter]);

  const activeCount = customers.filter((c) => c.status === "Active").length;
  const leadCount = customers.filter((c) => c.status === "Lead").length;
  const totalRevenue = customers.reduce((sum, c) => sum + c.spent, 0);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  }

  function openEdit(customer) {
    setEditing(customer.id);
    setForm({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      type: customer.type,
      status: customer.status,
      notes: customer.notes,
    });
    setError("");
    setModalOpen(true);
  }

  function saveCustomer(event) {
    event.preventDefault();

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

    if (editing) {
      setCustomers((current) =>
        current.map((customer) =>
          customer.id === editing
            ? { ...customer, ...form, name: form.name.trim() }
            : customer,
        ),
      );
      setSelected(null);
    } else {
      const customer = {
        ...form,
        id: `CUS-${String(Date.now()).slice(-6)}`,
        name: form.name.trim(),
        jobs: 0,
        spent: 0,
        joined: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        }),
        services: [],
      };

      setCustomers((current) => [customer, ...current]);
    }

    setModalOpen(false);
    setForm(emptyForm);
    setEditing(null);
    setError("");
  }

  function deleteCustomer(customer) {
    const confirmed = window.confirm(
      `Delete ${customer.name} from this preview customer list?`,
    );

    if (!confirmed) return;

    setCustomers((current) =>
      current.filter((item) => item.id !== customer.id),
    );
    setSelected(null);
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
          <span>＋</span> Add customer
        </button>
      </div>

      <div className="crm-preview-notice">
        <span>ⓘ</span>
        <p>
          <strong>Preview data</strong> — These are demonstration records.
          Changes are temporary and will reset when the page reloads.
        </p>
      </div>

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
          <small>Recorded sample revenue</small>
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
                        <small>{customer.id}</small>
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
                  <td>{customer.jobs}</td>
                  <td className="crm-money">{money(customer.spent)}</td>
                  <td>
                    <span
                      className={`crm-status crm-status--${customer.status.toLowerCase()}`}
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
              <p>Try changing your search or filters.</p>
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
        </div>
      </section>

      {selected && (
        <div className="crm-overlay" onMouseDown={() => setSelected(null)}>
          <aside
            className="crm-detail-panel"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="crm-detail-top">
              <span>Customer profile</span>
              <button onClick={() => setSelected(null)} aria-label="Close">
                ×
              </button>
            </div>

            <div className="crm-profile">
              <span className="crm-profile-avatar">
                {initials(selected.name)}
              </span>
              <h2>{selected.name}</h2>
              <span
                className={`crm-status crm-status--${selected.status.toLowerCase()}`}
              >
                {selected.status}
              </span>
              <small>{selected.id}</small>
            </div>

            <div className="crm-detail-actions">
              <button onClick={() => openEdit(selected)}>Edit customer</button>
              <button
                className="crm-delete-button"
                onClick={() => deleteCustomer(selected)}
              >
                Delete
              </button>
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
                <strong>{selected.joined}</strong>
              </div>
              <div>
                <small>Completed jobs</small>
                <strong>{selected.jobs}</strong>
              </div>
              <div>
                <small>Total spent</small>
                <strong>{money(selected.spent)}</strong>
              </div>
            </div>

            <div className="crm-detail-section">
              <h3>Service history</h3>
              {selected.services.length ? (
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
        </div>
      )}

      {modalOpen && (
        <div className="crm-overlay" onMouseDown={() => setModalOpen(false)}>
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
              <button onClick={() => setModalOpen(false)} aria-label="Close">
                ×
              </button>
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

              {error && <p className="crm-form-error">{error}</p>}

              <div className="crm-form-actions">
                <button
                  type="button"
                  className="crm-cancel-button"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button className="crm-primary-button" type="submit">
                  {editing ? "Save changes" : "Create customer"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
