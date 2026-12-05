import { useMemo, useState } from "react";

const initialQuotes = [
  {
    id: "QT-2026-001",
    customer: "Michael Anderson",
    email: "michael@example.com",
    phone: "+1 (555) 012-4831",
    address: "124 Oak Street, Austin, TX",
    created: "Dec 01, 2026",
    expires: "2026-12-15",
    status: "Sent",
    taxRate: 8,
    notes: "Customer prefers a morning appointment.",
    items: [
      { id: 1, description: "Driveway cleaning", quantity: 1, price: 180 },
      { id: 2, description: "Patio cleaning", quantity: 1, price: 95 },
    ],
  },
  {
    id: "QT-2026-002",
    customer: "Sarah Mitchell",
    email: "sarah@example.com",
    phone: "+1 (555) 019-2240",
    address: "82 Lakeview Drive, Austin, TX",
    created: "Dec 02, 2026",
    expires: "2026-12-16",
    status: "Approved",
    taxRate: 8,
    notes: "House washing requested.",
    items: [
      { id: 1, description: "House washing", quantity: 1, price: 320 },
      { id: 2, description: "Window cleaning", quantity: 1, price: 120 },
    ],
  },
  {
    id: "QT-2026-003",
    customer: "James Wilson",
    email: "james@example.com",
    phone: "+1 (555) 016-8302",
    address: "450 Commerce Avenue, Austin, TX",
    created: "Dec 03, 2026",
    expires: "2026-12-17",
    status: "Draft",
    taxRate: 8,
    notes: "",
    items: [
      {
        id: 1,
        description: "Commercial building washing",
        quantity: 1,
        price: 850,
      },
    ],
  },
  {
    id: "QT-2026-004",
    customer: "Emily Davis",
    email: "emily@example.com",
    phone: "+1 (555) 014-9912",
    address: "19 Willow Lane, Austin, TX",
    created: "Dec 03, 2026",
    expires: "2026-12-17",
    status: "Rejected",
    taxRate: 8,
    notes: "Customer declined the estimate.",
    items: [{ id: 1, description: "Roof cleaning", quantity: 1, price: 450 }],
  },
];

const blankForm = {
  customer: "",
  email: "",
  phone: "",
  address: "",
  expires: "",
  taxRate: 8,
  notes: "",
  items: [{ id: 1, description: "", quantity: 1, price: 0 }],
};

const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);

const dateLabel = (value) => {
  if (!value) return "Not set";
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      });
};

const totals = (quote) => {
  const subtotal = quote.items.reduce(
    (sum, item) => sum + Number(item.quantity || 0) * Number(item.price || 0),
    0,
  );
  const tax = subtotal * (Number(quote.taxRate || 0) / 100);

  return { subtotal, tax, total: subtotal + tax };
};

const statusClass = (status) =>
  `quotes-status quotes-status--${status.toLowerCase()}`;

export default function QuotesPage() {
  const [quotes, setQuotes] = useState(initialQuotes);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedQuote, setSelectedQuote] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [error, setError] = useState("");

  const filteredQuotes = useMemo(() => {
    return quotes.filter((quote) => {
      const query = search.toLowerCase();
      const matchesSearch =
        quote.id.toLowerCase().includes(query) ||
        quote.customer.toLowerCase().includes(query) ||
        quote.email.toLowerCase().includes(query);

      return (
        matchesSearch &&
        (statusFilter === "All" || quote.status === statusFilter)
      );
    });
  }, [quotes, search, statusFilter]);

  const stats = useMemo(() => {
    const approved = quotes.filter((quote) => quote.status === "Approved");
    const pending = quotes.filter((quote) =>
      ["Sent", "Draft"].includes(quote.status),
    );

    return {
      total: quotes.length,
      pending: pending.length,
      approved: approved.length,
      value: approved.reduce((sum, quote) => sum + totals(quote).total, 0),
    };
  }, [quotes]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...blankForm,
      items: [{ id: Date.now(), description: "", quantity: 1, price: 0 }],
    });
    setError("");
    setModalOpen(true);
  };

  const openEdit = (quote) => {
    if (!["Draft", "Sent"].includes(quote.status)) return;

    setEditingId(quote.id);
    setForm({
      customer: quote.customer,
      email: quote.email,
      phone: quote.phone,
      address: quote.address,
      expires: quote.expires,
      taxRate: quote.taxRate,
      notes: quote.notes,
      items: quote.items.map((item) => ({ ...item })),
    });
    setError("");
    setSelectedQuote(null);
    setModalOpen(true);
  };

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const updateItem = (id, field, value) => {
    setForm((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const addItem = () => {
    setForm((current) => ({
      ...current,
      items: [
        ...current.items,
        { id: Date.now(), description: "", quantity: 1, price: 0 },
      ],
    }));
  };

  const removeItem = (id) => {
    setForm((current) => ({
      ...current,
      items:
        current.items.length > 1
          ? current.items.filter((item) => item.id !== id)
          : current.items,
    }));
  };

  const saveQuote = (event) => {
    event.preventDefault();
    setError("");

    if (!form.customer.trim() || !form.phone.trim()) {
      setError("Customer name and phone number are required.");
      return;
    }

    if (
      form.items.some(
        (item) =>
          !item.description.trim() ||
          Number(item.quantity) < 1 ||
          Number(item.price) < 0,
      )
    ) {
      setError("Complete every line item with a valid quantity and price.");
      return;
    }

    const today = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });

    if (editingId) {
      setQuotes((current) =>
        current.map((quote) =>
          quote.id === editingId
            ? {
                ...quote,
                ...form,
                items: form.items.map((item) => ({ ...item })),
              }
            : quote,
        ),
      );
    } else {
      const nextNumber = String(
        Math.max(
          0,
          ...quotes.map((quote) => Number(quote.id.split("-").at(-1))),
        ) + 1,
      ).padStart(3, "0");

      setQuotes((current) => [
        {
          id: `QT-2026-${nextNumber}`,
          ...form,
          items: form.items.map((item) => ({ ...item })),
          created: today,
          status: "Draft",
        },
        ...current,
      ]);
    }

    setModalOpen(false);
  };

  const updateStatus = (id, status) => {
    setQuotes((current) =>
      current.map((quote) => (quote.id === id ? { ...quote, status } : quote)),
    );

    setSelectedQuote((current) =>
      current?.id === id ? { ...current, status } : current,
    );
  };

  const convertToBooking = (quote) => {
    updateStatus(quote.id, "Converted");
    setSelectedQuote(null);
  };

  const openQuote = (quote) => {
    setSelectedQuote(quote);
  };

  return (
    <section className="quotes-page">
      <div className="quotes-heading">
        <div>
          <span className="quotes-eyebrow">SALES MANAGEMENT</span>
          <h1>Quotes</h1>
          <p>
            Create estimates, manage approvals, and turn opportunities into
            jobs.
          </p>
        </div>
        <button className="crm-primary-button" onClick={openCreate}>
          <span>＋</span> Create quote
        </button>
      </div>

      <div className="quotes-preview">
        <span>ⓘ</span>
        <p>
          <strong>Preview mode:</strong> These are sample quotes. Changes are
          temporary and will reset when the page reloads.
        </p>
      </div>

      <div className="quotes-stats">
        <article className="quotes-stat">
          <span>Total quotes</span>
          <strong>{stats.total}</strong>
          <small>All recorded estimates</small>
        </article>
        <article className="quotes-stat">
          <span>Awaiting action</span>
          <strong>{stats.pending}</strong>
          <small>Drafts and sent quotes</small>
        </article>
        <article className="quotes-stat">
          <span>Approved</span>
          <strong>{stats.approved}</strong>
          <small>Customer-approved quotes</small>
        </article>
        <article className="quotes-stat">
          <span>Approved value</span>
          <strong>{money(stats.value)}</strong>
          <small>Before booking conversion</small>
        </article>
      </div>

      <div className="quotes-directory">
        <div className="quotes-directory-heading">
          <div>
            <h2>Quote register</h2>
            <p>Review and manage customer estimates.</p>
          </div>
          <span>{filteredQuotes.length} results</span>
        </div>

        <div className="quotes-toolbar">
          <div className="quotes-search">
            <span>⌕</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search quote number, customer or email..."
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All statuses</option>
            <option value="Draft">Draft</option>
            <option value="Sent">Sent</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Converted">Converted</option>
          </select>
        </div>

        <div className="quotes-table-wrap">
          <table className="quotes-table">
            <thead>
              <tr>
                <th>QUOTE</th>
                <th>CUSTOMER</th>
                <th>CREATED</th>
                <th>AMOUNT</th>
                <th>STATUS</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredQuotes.map((quote) => (
                <tr key={quote.id}>
                  <td>
                    <button
                      className="quotes-id-button"
                      onClick={() => openQuote(quote)}
                    >
                      {quote.id}
                    </button>
                    <small>Expires {dateLabel(quote.expires)}</small>
                  </td>
                  <td>
                    <strong>{quote.customer}</strong>
                    <small>{quote.email || quote.phone}</small>
                  </td>
                  <td>{quote.created}</td>
                  <td className="quotes-amount">
                    {money(totals(quote).total)}
                  </td>
                  <td>
                    <span className={statusClass(quote.status)}>
                      {quote.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="quotes-view-button"
                      onClick={() => openQuote(quote)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredQuotes.length === 0 && (
            <div className="quotes-empty">
              <span>⌕</span>
              <strong>No quotes found</strong>
              <p>Try another search or change the status filter.</p>
              <button
                onClick={() => {
                  setSearch("");
                  setStatusFilter("All");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>

      {modalOpen && (
        <div
          className="quotes-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModalOpen(false);
          }}
        >
          <section className="quotes-modal">
            <div className="quotes-modal-heading">
              <div>
                <span className="quotes-eyebrow">
                  {editingId ? "UPDATE ESTIMATE" : "NEW ESTIMATE"}
                </span>
                <h2>{editingId ? "Edit quote" : "Create a quote"}</h2>
                <p>Enter customer details and the services being quoted.</p>
              </div>
              <button type="button" onClick={() => setModalOpen(false)}>
                ×
              </button>
            </div>

            <form onSubmit={saveQuote}>
              <div className="quotes-form-section">
                <h3>Customer details</h3>
                <div className="quotes-form-grid">
                  <label>
                    Customer name *
                    <input
                      value={form.customer}
                      onChange={(event) =>
                        updateForm("customer", event.target.value)
                      }
                      placeholder="Customer full name"
                      required
                    />
                  </label>
                  <label>
                    Phone number *
                    <input
                      value={form.phone}
                      onChange={(event) =>
                        updateForm("phone", event.target.value)
                      }
                      placeholder="+1 (555) 000-0000"
                      required
                    />
                  </label>
                  <label>
                    Email address
                    <input
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        updateForm("email", event.target.value)
                      }
                      placeholder="customer@example.com"
                    />
                  </label>
                  <label>
                    Service address
                    <input
                      value={form.address}
                      onChange={(event) =>
                        updateForm("address", event.target.value)
                      }
                      placeholder="Street, city, state"
                    />
                  </label>
                </div>
              </div>

              <div className="quotes-form-section">
                <div className="quotes-items-heading">
                  <h3>Quoted services</h3>
                  <button type="button" onClick={addItem}>
                    ＋ Add line item
                  </button>
                </div>

                {form.items.map((item, index) => (
                  <div className="quotes-line-item" key={item.id}>
                    <label>
                      Description
                      <input
                        value={item.description}
                        onChange={(event) =>
                          updateItem(item.id, "description", event.target.value)
                        }
                        placeholder="e.g. Driveway cleaning"
                      />
                    </label>
                    <label>
                      Qty
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={item.quantity}
                        onChange={(event) =>
                          updateItem(item.id, "quantity", event.target.value)
                        }
                      />
                    </label>
                    <label>
                      Unit price ($)
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.price}
                        onChange={(event) =>
                          updateItem(item.id, "price", event.target.value)
                        }
                      />
                    </label>
                    <button
                      type="button"
                      className="quotes-remove-item"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove line item ${index + 1}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              <div className="quotes-form-grid quotes-extra-fields">
                <label>
                  Quote expiry
                  <input
                    type="date"
                    value={form.expires}
                    onChange={(event) =>
                      updateForm("expires", event.target.value)
                    }
                  />
                </label>
                <label>
                  Tax rate (%)
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={form.taxRate}
                    onChange={(event) =>
                      updateForm("taxRate", event.target.value)
                    }
                  />
                </label>
              </div>

              <label className="quotes-notes-label">
                Internal notes
                <textarea
                  value={form.notes}
                  onChange={(event) => updateForm("notes", event.target.value)}
                  placeholder="Add any relevant notes..."
                  rows="3"
                />
              </label>

              <div className="quotes-total-preview">
                <div>
                  <span>Subtotal</span>
                  <strong>{money(totals(form).subtotal)}</strong>
                </div>
                <div>
                  <span>Tax ({form.taxRate || 0}%)</span>
                  <strong>{money(totals(form).tax)}</strong>
                </div>
                <div className="quotes-grand-total">
                  <span>Total</span>
                  <strong>{money(totals(form).total)}</strong>
                </div>
              </div>

              {error && <p className="quotes-form-error">{error}</p>}

              <div className="quotes-form-actions">
                <button type="button" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="crm-primary-button">
                  {editingId ? "Save changes" : "Create draft quote"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selectedQuote && (
        <div
          className="quotes-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedQuote(null);
          }}
        >
          <section className="quotes-detail-panel">
            <div className="quotes-modal-heading">
              <div>
                <span className="quotes-eyebrow">QUOTE DETAILS</span>
                <h2>{selectedQuote.id}</h2>
                <span className={statusClass(selectedQuote.status)}>
                  {selectedQuote.status}
                </span>
              </div>
              <button onClick={() => setSelectedQuote(null)}>×</button>
            </div>

            <div className="quotes-detail-customer">
              <strong>{selectedQuote.customer}</strong>
              <span>{selectedQuote.email || "No email provided"}</span>
              <span>{selectedQuote.phone}</span>
              <span>{selectedQuote.address || "No address provided"}</span>
            </div>

            <div className="quotes-detail-section">
              <h3>Services and pricing</h3>
              {selectedQuote.items.map((item) => (
                <div className="quotes-detail-item" key={item.id}>
                  <span>
                    {item.description} × {item.quantity}
                  </span>
                  <strong>{money(item.quantity * item.price)}</strong>
                </div>
              ))}
              <div className="quotes-detail-item">
                <span>Subtotal</span>
                <strong>{money(totals(selectedQuote).subtotal)}</strong>
              </div>
              <div className="quotes-detail-item">
                <span>Tax ({selectedQuote.taxRate}%)</span>
                <strong>{money(totals(selectedQuote).tax)}</strong>
              </div>
              <div className="quotes-detail-item quotes-detail-total">
                <span>Total</span>
                <strong>{money(totals(selectedQuote).total)}</strong>
              </div>
            </div>

            <div className="quotes-detail-section">
              <h3>Quote information</h3>
              <p>Created: {selectedQuote.created}</p>
              <p>Expires: {dateLabel(selectedQuote.expires)}</p>
              <p>Notes: {selectedQuote.notes || "No notes"}</p>
            </div>

            <div className="quotes-detail-actions">
              {["Draft", "Sent"].includes(selectedQuote.status) && (
                <>
                  <button onClick={() => openEdit(selectedQuote)}>
                    Edit quote
                  </button>
                  <button
                    onClick={() => updateStatus(selectedQuote.id, "Sent")}
                  >
                    Mark as sent
                  </button>
                  <button
                    onClick={() => updateStatus(selectedQuote.id, "Approved")}
                  >
                    Approve
                  </button>
                  <button
                    className="quotes-reject-button"
                    onClick={() => updateStatus(selectedQuote.id, "Rejected")}
                  >
                    Reject
                  </button>
                </>
              )}
              {selectedQuote.status === "Approved" && (
                <button
                  className="crm-primary-button"
                  onClick={() => convertToBooking(selectedQuote)}
                >
                  Convert to booking
                </button>
              )}
              {selectedQuote.status === "Converted" && (
                <p className="quotes-converted-note">
                  This quote has been marked as converted. Booking creation will
                  be connected when the scheduling workflow is implemented.
                </p>
              )}
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
