import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../utils/apiRequest";
import DashboardModalOverlay from "../../components/common/DashboardModalOverlay.jsx";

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

const getStaffCode = (person) => person.staffCode || person.id;

export default function StaffPage() {
  const [staff, setStaff] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [modal, setModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");

  const loadStaff = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const result = await apiRequest("/staff");
      setStaff(result.data.staff || []);
    } catch (requestError) {
      setPageError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return staff.filter((person) => {
      const matchesSearch =
        !query ||
        [
          person.name,
          person.role,
          person.email,
          person.phone,
          getStaffCode(person),
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(query),
        );

      return matchesSearch && (filter === "All" || person.status === filter);
    });
  }, [staff, search, filter]);

  const active = staff.filter((person) => person.status === "Active").length;
  const averageRate = staff.length
    ? staff.reduce((sum, person) => sum + Number(person.rate || 0), 0) /
      staff.length
    : 0;

  function openCreate() {
    setEditing(null);
    setForm(blank);
    setError("");
    setSelected(null);
    setModal(true);
  }

  function openEdit(person) {
    setEditing(person.id);
    setForm({
      name: person.name || "",
      role: person.role || "Other",
      email: person.email || "",
      phone: person.phone || "",
      status: person.status || "Active",
      rate: String(person.rate ?? ""),
      availability: person.availability || "Full-time",
    });
    setSelected(null);
    setError("");
    setModal(true);
  }

  async function save(event) {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      setError("Name, email and phone number are required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Enter a valid email address.");
      return;
    }

    const rate = Number(form.rate || 0);

    if (!Number.isFinite(rate) || rate < 0) {
      setError("Enter a valid hourly rate.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      role: form.role,
      email: form.email.trim(),
      phone: form.phone.trim(),
      status: form.status,
      rate,
      availability: form.availability,
    };

    setSaving(true);

    try {
      if (editing) {
        const result = await apiRequest(`/staff/${editing}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });

        const updated = result.data.staffMember;
        setStaff((current) =>
          current.map((person) => (person.id === editing ? updated : person)),
        );
      } else {
        const result = await apiRequest("/staff", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setStaff((current) => [result.data.staffMember, ...current]);
      }

      setModal(false);
      setForm(blank);
      setEditing(null);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deactivate(person) {
    if (
      person.status === "Inactive" ||
      !window.confirm(`Deactivate ${person.name}?`)
    ) {
      return;
    }

    setPageError("");

    try {
      await apiRequest(`/staff/${person.id}`, {
        method: "DELETE",
      });

      const updated = { ...person, status: "Inactive" };

      setStaff((current) =>
        current.map((item) => (item.id === person.id ? updated : item)),
      );
      setSelected(null);
    } catch (requestError) {
      setPageError(requestError.message);
    }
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
          + Add team member
        </button>
      </header>

      {pageError && (
        <div className="ops-error" role="alert">
          {pageError}
          <button onClick={loadStaff}>Retry</button>
        </div>
      )}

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
          {loading ? (
            <div className="ops-empty">
              <strong>Loading team members...</strong>
              <p>Retrieving staff records from the database.</p>
            </div>
          ) : (
            <>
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
                            <small>{getStaffCode(person)}</small>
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
                  <p>
                    {staff.length
                      ? "Try another search or change the status filter."
                      : "Add your first team member to get started."}
                  </p>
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
            </>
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
              <span>TEAM MEMBER PROFILE</span>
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
                <strong>{getStaffCode(selected)}</strong>
              </div>
            </div>

            <div className="ops-drawer-actions">
              <button
                className="ops-primary"
                onClick={() => openEdit(selected)}
              >
                Edit member
              </button>
              {selected.status === "Active" && (
                <button
                  className="ops-danger"
                  onClick={() => deactivate(selected)}
                >
                  Deactivate member
                </button>
              )}
            </div>
          </aside>
        </DashboardModalOverlay>
      )}

      {modal && (
        <DashboardModalOverlay
          className="ops-overlay"
          onClose={() => !saving && setModal(false)}
          closeDisabled={saving}
        >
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

              {error && (
                <p className="ops-error" role="alert">
                  {error}
                </p>
              )}

              <div className="ops-form-actions">
                <button
                  type="button"
                  className="ops-secondary"
                  onClick={() => setModal(false)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button className="ops-primary" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editing
                      ? "Save changes"
                      : "Add team member"}
                </button>
              </div>
            </form>
          </section>
        </DashboardModalOverlay>
      )}
    </div>
  );
}
