import { useMemo, useState } from "react";

const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const today = () => new Date().toISOString().slice(0, 10);

export default function OperationsModule({ config }) {
  const [records, setRecords] = useState(config.initial);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");

  const blank = Object.fromEntries(
    config.fields.map((field) => [field.name, field.defaultValue ?? ""]),
  );

  const [form, setForm] = useState(blank);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return records.filter((record) => {
      const searchable = config.searchFields
        .map((field) => record[field] ?? "")
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchable.includes(query);
      const matchesFilter =
        filter === "All" || record[config.filterField] === filter;

      return matchesSearch && matchesFilter;
    });
  }, [records, search, filter, config]);

  const stats = config.getStats(records);

  function openCreate() {
    setEditingId(null);
    setForm({
      ...blank,
      ...(config.dateField ? { [config.dateField]: today() } : {}),
    });
    setError("");
    setModalOpen(true);
  }

  function openEdit(record) {
    setEditingId(record.id);
    setForm({ ...record });
    setError("");
    setModalOpen(true);
  }

  function saveRecord(event) {
    event.preventDefault();

    for (const field of config.fields) {
      if (field.required && !String(form[field.name] ?? "").trim()) {
        setError(`${field.label} is required.`);
        return;
      }
    }

    const saved = {
      ...form,
      id: editingId || `${config.idPrefix}-${Date.now()}`,
    };

    if (config.prepareRecord) {
      Object.assign(saved, config.prepareRecord(saved));
    }

    setRecords((current) =>
      editingId
        ? current.map((record) => (record.id === editingId ? saved : record))
        : [saved, ...current],
    );

    setModalOpen(false);
    setError("");
  }

  function deleteRecord(id) {
    if (!window.confirm("Delete this record? This cannot be undone.")) return;

    setRecords((current) => current.filter((record) => record.id !== id));

    if (selected?.id === id) setSelected(null);
  }

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function renderField(field) {
    const common = {
      id: field.name,
      name: field.name,
      value: form[field.name] ?? "",
      required: field.required,
      onChange: (event) => updateField(field.name, event.target.value),
    };

    return (
      <label className="ops-form-field" key={field.name}>
        <span>
          {field.label}
          {field.required ? " *" : ""}
        </span>

        {field.type === "select" ? (
          <select {...common}>
            <option value="">Select {field.label.toLowerCase()}</option>
            {field.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        ) : field.type === "textarea" ? (
          <textarea {...common} rows="3" />
        ) : (
          <input
            {...common}
            type={field.type || "text"}
            min={field.min}
            step={field.step}
            placeholder={field.placeholder || ""}
          />
        )}
      </label>
    );
  }

  function renderValue(record, column) {
    const value = record[column.key];

    if (column.format === "money") return money(value);

    if (column.format === "date" && value) {
      return new Date(`${value}T12:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    }

    if (column.format === "status") {
      return (
        <span
          className={`ops-status ops-status--${String(value).toLowerCase().replaceAll(" ", "-")}`}
        >
          {value || "Not set"}
        </span>
      );
    }

    return value || "—";
  }

  return (
    <section className="ops-module-page">
      <header className="ops-module-heading">
        <div>
          <div className="ops-eyebrow">{config.eyebrow}</div>
          <h1>{config.title}</h1>
          <p>{config.description}</p>
        </div>

        <button className="ops-primary-button" onClick={openCreate}>
          <span>＋</span> {config.createLabel}
        </button>
      </header>

      <div className="ops-module-stats">
        {stats.map((stat) => (
          <article className="ops-module-stat" key={stat.label}>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
            <small>{stat.description}</small>
          </article>
        ))}
      </div>

      {config.notice && (
        <div className="ops-module-notice">
          <span>ⓘ</span>
          {config.notice}
        </div>
      )}

      <div className="ops-module-toolbar">
        <label className="ops-module-search">
          <span>⌕</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={config.searchPlaceholder}
          />
        </label>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          {["All", ...config.filters].map((option) => (
            <option key={option} value={option}>
              {option === "All" ? "All records" : option}
            </option>
          ))}
        </select>

        <span className="ops-result-count">
          {filtered.length} {filtered.length === 1 ? "record" : "records"}
        </span>
      </div>

      <div className="ops-module-table-wrap">
        <table className="ops-module-table">
          <thead>
            <tr>
              {config.columns.map((column) => (
                <th key={column.key}>{column.label}</th>
              ))}
              <th className="ops-actions-heading">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((record) => (
              <tr key={record.id}>
                {config.columns.map((column) => (
                  <td key={column.key}>
                    {column.primary ? (
                      <button
                        className="ops-record-link"
                        onClick={() => setSelected(record)}
                      >
                        {renderValue(record, column)}
                      </button>
                    ) : (
                      renderValue(record, column)
                    )}
                  </td>
                ))}

                <td>
                  <div className="ops-row-actions">
                    <button onClick={() => setSelected(record)}>View</button>
                    <button onClick={() => openEdit(record)}>Edit</button>
                    <button
                      className="ops-delete-action"
                      onClick={() => deleteRecord(record.id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filtered.length === 0 && (
              <tr>
                <td colSpan={config.columns.length + 1}>
                  <div className="ops-empty-state">
                    <span>{config.emptyIcon}</span>
                    <strong>No matching records</strong>
                    <p>Try another search or create a new record.</p>
                    <button onClick={openCreate}>{config.createLabel}</button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div
          className="ops-module-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModalOpen(false);
          }}
        >
          <form className="ops-module-modal" onSubmit={saveRecord}>
            <header>
              <div>
                <span>{config.eyebrow}</span>
                <h2>
                  {editingId
                    ? `Edit ${config.singular}`
                    : `New ${config.singular}`}
                </h2>
              </div>
              <button type="button" onClick={() => setModalOpen(false)}>
                ×
              </button>
            </header>

            <div className="ops-module-form-grid">
              {config.fields.map(renderField)}
            </div>

            {error && <p className="ops-form-error">{error}</p>}

            <footer>
              <button
                type="button"
                className="ops-secondary-button"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="ops-primary-button">
                {editingId
                  ? "Save changes"
                  : `Create ${config.singular.toLowerCase()}`}
              </button>
            </footer>
          </form>
        </div>
      )}

      {selected && (
        <div
          className="ops-module-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <aside className="ops-module-drawer">
            <header>
              <div>
                <span>{config.eyebrow}</span>
                <h2>{config.singular} details</h2>
              </div>
              <button onClick={() => setSelected(null)}>×</button>
            </header>

            <div className="ops-detail-list">
              {config.fields.map((field) => (
                <div key={field.name}>
                  <span>{field.label}</span>
                  <strong>
                    {field.type === "number" && field.money
                      ? money(selected[field.name])
                      : selected[field.name] || "—"}
                  </strong>
                </div>
              ))}
            </div>

            <footer>
              <button
                className="ops-secondary-button"
                onClick={() => setSelected(null)}
              >
                Close
              </button>
              <button
                className="ops-primary-button"
                onClick={() => {
                  openEdit(selected);
                  setSelected(null);
                }}
              >
                Edit record
              </button>
            </footer>
          </aside>
        </div>
      )}
    </section>
  );
}
