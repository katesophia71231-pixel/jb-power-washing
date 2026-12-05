import { useMemo, useState } from "react";

const initialStaff = [
  {
    id: "STF-001",
    name: "Jordan Blake",
    role: "Operations Manager",
    email: "jordan@example.com",
    phone: "+1 (555) 010-2241",
    status: "Active",
    rate: 28,
    availability: "Full-time",
  },
  {
    id: "STF-002",
    name: "Chris Morgan",
    role: "Pressure Washing Technician",
    email: "chris@example.com",
    phone: "+1 (555) 010-3382",
    status: "Active",
    rate: 22,
    availability: "Full-time",
  },
  {
    id: "STF-003",
    name: "Taylor Reed",
    role: "Cleaning Technician",
    email: "taylor@example.com",
    phone: "+1 (555) 010-4493",
    status: "Active",
    rate: 20,
    availability: "Part-time",
  },
  {
    id: "STF-004",
    name: "Alex Carter",
    role: "Support Assistant",
    email: "alex@example.com",
    phone: "+1 (555) 010-5524",
    status: "Inactive",
    rate: 18,
    availability: "Part-time",
  },
];

const blank = {
  name: "",
  role: "Pressure Washing Technician",
  email: "",
  phone: "",
  status: "Active",
  rate: "",
  availability: "Full-time",
};
const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

export default function StaffPage() {
  const [staff, setStaff] = useState(initialStaff);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [modal, setModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");

  const filtered = useMemo(
    () =>
      staff.filter((person) => {
        const query = search.toLowerCase();
        return (
          (!query ||
            [person.name, person.role, person.email, person.id].some((value) =>
              value.toLowerCase().includes(query),
            )) &&
          (filter === "All" || person.status === filter)
        );
      }),
    [staff, search, filter],
  );

  const active = staff.filter((person) => person.status === "Active").length;
  const averageRate = staff.length
    ? staff.reduce((sum, person) => sum + Number(person.rate), 0) / staff.length
    : 0;

  function openCreate() {
    setEditing(null);
    setForm(blank);
    setError("");
    setModal(true);
  }

  function openEdit(person) {
    setEditing(person.id);
    setForm({ ...person, rate: String(person.rate) });
    setSelected(null);
    setError("");
    setModal(true);
  }

  function save(event) {
    event.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      setError("Name, email and phone number are required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Enter a valid email address.");
      return;
    }

    if (editing) {
      setStaff((current) =>
        current.map((person) =>
          person.id === editing
            ? { ...person, ...form, rate: Number(form.rate) || 0 }
            : person,
        ),
      );
    } else {
      setStaff((current) => [
        {
          ...form,
          id: `STF-${String(Date.now()).slice(-6)}`,
          rate: Number(form.rate) || 0,
        },
        ...current,
      ]);
    }
    setModal(false);
    setForm(blank);
  }

  function remove(person) {
    if (!window.confirm(`Remove ${person.name} from this preview staff list?`))
      return;
    setStaff((current) => current.filter((item) => item.id !== person.id));
    setSelected(null);
  }

  return (
    <div className="ops-page">
      <header className="ops-heading">
        <div>
          <span className="ops-eyebrow">TEAM OPERATIONS</span>
          <h1>Staff management</h1>
          <p>Manage your team, roles, availability and hourly rates.</p>
        </div>
        <button className="ops-primary" onClick={openCreate}>
          ＋ Add team member
        </button>
      </header>

      <div className="ops-notice">
        <strong>Preview data</strong>
        <span>
          Staff records are currently stored in page state and reset when the
          page reloads.
        </span>
      </div>

      <section className="ops-stats">
        <article>
          <span>Team members</span>
          <strong>{staff.length}</strong>
          <small>All staff records</small>
        </article>
        <article>
          <span>Active members</span>
          <strong>{active}</strong>
          <small>Currently active</small>
        </article>
        <article>
          <span>Inactive members</span>
          <strong>{staff.length - active}</strong>
          <small>Not currently active</small>
        </article>
        <article>
          <span>Average hourly rate</span>
          <strong>{money(averageRate)}</strong>
          <small>Across listed team members</small>
        </article>
      </section>

      <section className="ops-panel">
        <div className="ops-panel-heading">
          <div>
            <h2>Team directory</h2>
            <p>View and manage staff records.</p>
          </div>
          <span className="ops-count">{filtered.length} members</span>
        </div>
        <div className="ops-toolbar">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, role, email or ID..."
            aria-label="Search staff"
          />
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter staff status"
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
                <th>Team member</th>
                <th>Contact</th>
                <th>Role</th>
                <th>Availability</th>
                <th>Hourly rate</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((person) => (
                <tr key={person.id}>
                  <td>
                    <button
                      className="ops-person"
                      onClick={() => setSelected(person)}
                    >
                      <span className="ops-avatar">
                        {person.name
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)}
                      </span>
                      <span>
                        <strong>{person.name}</strong>
                        <small>{person.id}</small>
                      </span>
                    </button>
                  </td>
                  <td>
                    <span className="ops-cell-main">{person.email}</span>
                    <small className="ops-cell-sub">{person.phone}</small>
                  </td>
                  <td>{person.role}</td>
                  <td>{person.availability}</td>
                  <td className="ops-money">{money(person.rate)}/hr</td>
                  <td>
                    <span
                      className={`ops-status ${person.status === "Active" ? "is-active" : "is-inactive"}`}
                    >
                      {person.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="ops-text-button"
                      onClick={() => setSelected(person)}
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
              <strong>No team members found</strong>
              <p>Try another search or change the status filter.</p>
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
        <div className="ops-overlay" onMouseDown={() => setSelected(null)}>
          <aside
            className="ops-drawer"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="ops-drawer-top">
              <span>TEAM MEMBER PROFILE</span>
              <button onClick={() => setSelected(null)}>×</button>
            </div>
            <div className="ops-drawer-profile">
              <span className="ops-avatar ops-avatar-large">
                {selected.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)}
              </span>
              <h2>{selected.name}</h2>
              <p>{selected.role}</p>
              <span
                className={`ops-status ${selected.status === "Active" ? "is-active" : "is-inactive"}`}
              >
                {selected.status}
              </span>
            </div>
            <div className="ops-detail-list">
              <div>
                <small>Email</small>
                <strong>{selected.email}</strong>
              </div>
              <div>
                <small>Phone</small>
                <strong>{selected.phone}</strong>
              </div>
              <div>
                <small>Availability</small>
                <strong>{selected.availability}</strong>
              </div>
              <div>
                <small>Hourly rate</small>
                <strong>{money(selected.rate)}</strong>
              </div>
              <div>
                <small>Staff ID</small>
                <strong>{selected.id}</strong>
              </div>
            </div>
            <div className="ops-drawer-actions">
              <button
                className="ops-primary"
                onClick={() => openEdit(selected)}
              >
                Edit member
              </button>
              <button className="ops-danger" onClick={() => remove(selected)}>
                Remove member
              </button>
            </div>
          </aside>
        </div>
      )}

      {modal && (
        <div className="ops-overlay" onMouseDown={() => setModal(false)}>
          <section
            className="ops-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="ops-modal-heading">
              <div>
                <span className="ops-eyebrow">TEAM DIRECTORY</span>
                <h2>{editing ? "Edit team member" : "Add team member"}</h2>
                <p>Enter the team member's information.</p>
              </div>
              <button onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={save}>
              <label>
                Full name *
                <input
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  required
                />
              </label>
              <div className="ops-form-grid">
                <label>
                  Email address *
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) =>
                      setForm({ ...form, email: event.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Phone number *
                  <input
                    value={form.phone}
                    onChange={(event) =>
                      setForm({ ...form, phone: event.target.value })
                    }
                    required
                  />
                </label>
              </div>
              <div className="ops-form-grid">
                <label>
                  Role
                  <select
                    value={form.role}
                    onChange={(event) =>
                      setForm({ ...form, role: event.target.value })
                    }
                  >
                    <option>Pressure Washing Technician</option>
                    <option>Cleaning Technician</option>
                    <option>Operations Manager</option>
                    <option>Support Assistant</option>
                    <option>Administrator</option>
                    <option>Other</option>
                  </select>
                </label>
                <label>
                  Hourly rate ($)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.rate}
                    onChange={(event) =>
                      setForm({ ...form, rate: event.target.value })
                    }
                  />
                </label>
              </div>
              <div className="ops-form-grid">
                <label>
                  Availability
                  <select
                    value={form.availability}
                    onChange={(event) =>
                      setForm({ ...form, availability: event.target.value })
                    }
                  >
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Contract</option>
                    <option>On-call</option>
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
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </label>
              </div>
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
                  {editing ? "Save changes" : "Add team member"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
