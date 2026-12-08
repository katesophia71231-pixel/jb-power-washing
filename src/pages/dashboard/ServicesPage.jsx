import { useMemo, useState } from "react";
import DashboardModalOverlay from "../../components/common/DashboardModalOverlay.jsx";

const initialServices = [
  {
    id: "SRV-001",
    name: "House Washing",
    category: "Residential",
    description: "Exterior siding and surface cleaning.",
    price: 320,
    unit: "per project",
    duration: 120,
    status: "Active",
  },
  {
    id: "SRV-002",
    name: "Driveway Cleaning",
    category: "Residential",
    description: "Concrete driveway and walkway cleaning.",
    price: 180,
    unit: "per project",
    duration: 90,
    status: "Active",
  },
  {
    id: "SRV-003",
    name: "Roof Cleaning",
    category: "Residential",
    description: "Roof surface cleaning assessment and service.",
    price: 450,
    unit: "starting at",
    duration: 180,
    status: "Active",
  },
  {
    id: "SRV-004",
    name: "Commercial Exterior Cleaning",
    category: "Commercial",
    description: "Exterior cleaning for commercial properties.",
    price: 650,
    unit: "starting at",
    duration: 240,
    status: "Active",
  },
  {
    id: "SRV-005",
    name: "Patio Cleaning",
    category: "Residential",
    description: "Outdoor patio and paved surface cleaning.",
    price: 150,
    unit: "per project",
    duration: 75,
    status: "Inactive",
  },
];

const blank = {
  name: "",
  category: "Residential",
  description: "",
  price: "",
  unit: "per project",
  duration: "60",
  status: "Active",
};
const money = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    Number(value) || 0,
  );

export default function ServicesPage() {
  const [services, setServices] = useState(initialServices);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [modal, setModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");

  const filtered = useMemo(
    () =>
      services.filter((service) => {
        const query = search.toLowerCase();
        return (
          (!query ||
            [
              service.name,
              service.category,
              service.description,
              service.id,
            ].some((value) => value.toLowerCase().includes(query))) &&
          (filter === "All" || service.status === filter)
        );
      }),
    [services, search, filter],
  );

  const active = services.filter(
    (service) => service.status === "Active",
  ).length;
  const average = services.length
    ? services.reduce((sum, service) => sum + Number(service.price), 0) /
      services.length
    : 0;

  function openCreate() {
    setEditing(null);
    setForm(blank);
    setError("");
    setModal(true);
  }

  function openEdit(service) {
    setEditing(service.id);
    setForm({
      ...service,
      price: String(service.price),
      duration: String(service.duration),
    });
    setSelected(null);
    setError("");
    setModal(true);
  }

  function save(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      setError("Enter a service name.");
      return;
    }
    if (!(Number(form.price) >= 0)) {
      setError("Enter a valid service price.");
      return;
    }

    const record = {
      ...form,
      name: form.name.trim(),
      price: Number(form.price),
      duration: Number(form.duration) || 0,
    };
    if (editing)
      setServices((current) =>
        current.map((service) =>
          service.id === editing ? { ...service, ...record } : service,
        ),
      );
    else
      setServices((current) => [
        { ...record, id: `SRV-${String(Date.now()).slice(-6)}` },
        ...current,
      ]);

    setModal(false);
    setForm(blank);
  }

  function remove(service) {
    if (
      !window.confirm(
        `Delete ${service.name} from this preview service catalogue?`,
      )
    )
      return;
    setServices((current) => current.filter((item) => item.id !== service.id));
    setSelected(null);
  }

  return (
    <div className="ops-page">
      <header className="ops-heading">
        <div>
          <span className="ops-eyebrow">SERVICE CATALOGUE</span>
          <h1>Services & pricing</h1>
          <p>
            Manage the services you offer, pricing and estimated job durations.
          </p>
        </div>
        <button className="ops-primary" onClick={openCreate}>
          ＋ Add service
        </button>
      </header>
      <div className="ops-notice">
        <strong>Preview data</strong>
        <span>
          These are example service offerings. Changes are temporary until
          backend storage is connected.
        </span>
      </div>

      <section className="ops-stats">
        <article>
          <span>Total services</span>
          <strong>{services.length}</strong>
          <small>Listed in the catalogue</small>
        </article>
        <article>
          <span>Active services</span>
          <strong>{active}</strong>
          <small>Available for selection</small>
        </article>
        <article>
          <span>Inactive services</span>
          <strong>{services.length - active}</strong>
          <small>Currently unavailable</small>
        </article>
        <article>
          <span>Average listed price</span>
          <strong>{money(average)}</strong>
          <small>Across all catalogue items</small>
        </article>
      </section>

      <section className="ops-panel">
        <div className="ops-panel-heading">
          <div>
            <h2>Service catalogue</h2>
            <p>Keep your service descriptions and pricing organised.</p>
          </div>
          <span className="ops-count">{filtered.length} services</span>
        </div>
        <div className="ops-toolbar">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search services..."
            aria-label="Search services"
          />
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter services"
          >
            <option>All</option>
            <option>Active</option>
            <option>Inactive</option>
          </select>
        </div>
        <div className="ops-table-wrap">
          <table className="ops-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Category</th>
                <th>Price</th>
                <th>Pricing model</th>
                <th>Est. duration</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((service) => (
                <tr key={service.id}>
                  <td>
                    <button
                      className="ops-person"
                      onClick={() => setSelected(service)}
                    >
                      <span className="ops-service-icon">✦</span>
                      <span>
                        <strong>{service.name}</strong>
                        <small>{service.id}</small>
                      </span>
                    </button>
                  </td>
                  <td>{service.category}</td>
                  <td className="ops-money">{money(service.price)}</td>
                  <td>{service.unit}</td>
                  <td>{service.duration} min</td>
                  <td>
                    <span
                      className={`ops-status ${service.status === "Active" ? "is-active" : "is-inactive"}`}
                    >
                      {service.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="ops-text-button"
                      onClick={() => setSelected(service)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && (
            <div className="ops-empty">
              <strong>No services found</strong>
              <p>Try another search or filter.</p>
              <button
                onClick={() => {
                  setSearch("");
                  setFilter("All");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>

      {selected && (
        <DashboardModalOverlay
          className="ops-overlay"
          onClose={() => setSelected(null)}
        >
          <aside
            className="ops-drawer"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="ops-drawer-top">
              <span>SERVICE DETAILS</span>
            </div>
            <div className="ops-drawer-profile">
              <span className="ops-service-icon ops-service-icon-large">✦</span>
              <h2>{selected.name}</h2>
              <p>{selected.category} service</p>
              <span
                className={`ops-status ${selected.status === "Active" ? "is-active" : "is-inactive"}`}
              >
                {selected.status}
              </span>
            </div>
            <div className="ops-detail-list">
              <div>
                <small>Description</small>
                <strong>
                  {selected.description || "No description provided."}
                </strong>
              </div>
              <div>
                <small>Price</small>
                <strong>
                  {money(selected.price)} · {selected.unit}
                </strong>
              </div>
              <div>
                <small>Estimated duration</small>
                <strong>{selected.duration} minutes</strong>
              </div>
              <div>
                <small>Service ID</small>
                <strong>{selected.id}</strong>
              </div>
            </div>
            <div className="ops-drawer-actions">
              <button
                className="ops-primary"
                onClick={() => openEdit(selected)}
              >
                Edit service
              </button>
              <button className="ops-danger" onClick={() => remove(selected)}>
                Delete service
              </button>
            </div>
          </aside>
        </DashboardModalOverlay>
      )}

      {modal && (
        <DashboardModalOverlay
          className="ops-overlay"
          onClose={() => setModal(false)}
        >
          <section
            className="ops-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="ops-modal-heading">
              <div>
                <span className="ops-eyebrow">SERVICE CATALOGUE</span>
                <h2>{editing ? "Edit service" : "Add a service"}</h2>
                <p>Define the service and how it is priced.</p>
              </div>
            </div>
            <form onSubmit={save}>
              <label>
                Service name *
                <input
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="e.g. Deck cleaning"
                  required
                />
              </label>
              <label>
                Description
                <textarea
                  rows="3"
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  placeholder="Describe what this service includes..."
                />
              </label>
              <div className="ops-form-grid">
                <label>
                  Category
                  <select
                    value={form.category}
                    onChange={(event) =>
                      setForm({ ...form, category: event.target.value })
                    }
                  >
                    <option>Residential</option>
                    <option>Commercial</option>
                    <option>Specialty</option>
                  </select>
                </label>
                <label>
                  Price ($)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(event) =>
                      setForm({ ...form, price: event.target.value })
                    }
                    required
                  />
                </label>
              </div>
              <div className="ops-form-grid">
                <label>
                  Pricing model
                  <select
                    value={form.unit}
                    onChange={(event) =>
                      setForm({ ...form, unit: event.target.value })
                    }
                  >
                    <option>per project</option>
                    <option>starting at</option>
                    <option>per hour</option>
                    <option>per square foot</option>
                  </select>
                </label>
                <label>
                  Estimated duration (minutes)
                  <input
                    type="number"
                    min="0"
                    value={form.duration}
                    onChange={(event) =>
                      setForm({ ...form, duration: event.target.value })
                    }
                  />
                </label>
              </div>
              <label>
                Status
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm({ ...form, status: event.target.value })
                  }
                >
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </label>
              {error && <p className="ops-error">{error}</p>}
              <div className="ops-form-actions">
                <button
                  type="button"
                  className="ops-secondary"
                  onClick={() => setModal(false)}
                >
                  Cancel
                </button>
                <button className="ops-primary">
                  {editing ? "Save changes" : "Create service"}
                </button>
              </div>
            </form>
          </section>
        </DashboardModalOverlay>
      )}
    </div>
  );
}
