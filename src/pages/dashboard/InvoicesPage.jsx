import { useMemo, useState } from "react";
import { useBookings } from "../../app/providers/BookingProvider.jsx";
import { useInvoices } from "../../app/providers/InvoiceProvider.jsx";
import DashboardModalOverlay from "../../components/common/DashboardModalOverlay.jsx";

const blankForm = {
  bookingId: "",
  customer: "",
  email: "",
  phone: "",
  address: "",
  issueDate: new Date().toISOString().slice(0, 10),
  dueDate: "",
  taxRate: 8,
  notes: "",
  items: [{ id: 1, description: "", quantity: 1, price: 0 }],
  amountPaid: 0,
  status: "Draft",
};

const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(value) || 0);

const dateLabel = (value) => {
  if (!value) return "Not set";

  return new Date(`${value}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

const totals = (invoice) => {
  const subtotal = invoice.items.reduce(
    (sum, item) => sum + Number(item.quantity || 0) * Number(item.price || 0),
    0,
  );

  const tax = subtotal * (Number(invoice.taxRate || 0) / 100);
  const total = subtotal + tax;
  const paid = Number(invoice.amountPaid || 0);

  return {
    subtotal,
    tax,
    total,
    paid,
    balance: Math.max(0, total - paid),
  };
};

const effectiveStatus = (invoice) => {
  const { total, paid, balance } = totals(invoice);

  if (invoice.status === "Cancelled" || invoice.status === "Draft") {
    return invoice.status;
  }

  if (paid >= total && total > 0) return "Paid";
  if (paid > 0) return "Partially Paid";

  if (
    invoice.dueDate &&
    invoice.dueDate < new Date().toISOString().slice(0, 10)
  ) {
    return "Overdue";
  }

  return invoice.status === "Overdue" ? "Sent" : invoice.status;
};

const statusClass = (status) =>
  `invoice-status invoice-status--${status.toLowerCase().replaceAll(" ", "-")}`;

export default function InvoicesPage() {
  const { invoices, setInvoices } = useInvoices();
  const { bookings } = useBookings();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [error, setError] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");

  const records = useMemo(
    () =>
      invoices.map((invoice) => ({
        ...invoice,
        displayStatus: effectiveStatus(invoice),
      })),
    [invoices],
  );

  const filteredInvoices = useMemo(() => {
    const query = search.trim().toLowerCase();

    return records
      .filter((invoice) => {
        const matchesSearch = [
          invoice.id,
          invoice.customer,
          invoice.email,
          invoice.bookingId || "",
        ].some((value) => value.toLowerCase().includes(query));

        return (
          matchesSearch &&
          (statusFilter === "All" || invoice.displayStatus === statusFilter)
        );
      })
      .sort((a, b) => b.issueDate.localeCompare(a.issueDate));
  }, [records, search, statusFilter]);

  const stats = useMemo(() => {
    const active = records.filter(
      (invoice) => invoice.displayStatus !== "Cancelled",
    );

    return {
      total: records.length,
      outstanding: active.reduce(
        (sum, invoice) => sum + totals(invoice).balance,
        0,
      ),
      paid: active.reduce((sum, invoice) => sum + totals(invoice).paid, 0),
      overdue: records.filter((invoice) => invoice.displayStatus === "Overdue")
        .length,
    };
  }, [records]);

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function openCreate() {
    setEditingId(null);
    setForm({
      ...blankForm,
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      items: [{ id: Date.now(), description: "", quantity: 1, price: 0 }],
    });
    setError("");
    setModalOpen(true);
  }

  function openFromBooking(bookingId) {
    const booking = bookings.find((item) => item.id === bookingId);
    if (!booking) return;

    setForm((current) => ({
      ...current,
      bookingId: booking.id,
      customer: booking.customer,
      email: booking.email || "",
      phone: booking.phone || "",
      address: booking.address || "",
      items: [
        {
          id: Date.now(),
          description: booking.service,
          quantity: 1,
          price: Number(booking.price) || 0,
        },
      ],
    }));
  }

  function openEdit(invoice) {
    if (["Paid", "Cancelled"].includes(invoice.displayStatus)) return;

    setEditingId(invoice.id);
    setForm({
      bookingId: invoice.bookingId || "",
      customer: invoice.customer,
      email: invoice.email || "",
      phone: invoice.phone || "",
      address: invoice.address || "",
      issueDate: invoice.issueDate,
      dueDate: invoice.dueDate || "",
      taxRate: invoice.taxRate,
      notes: invoice.notes || "",
      items: invoice.items.map((item) => ({ ...item })),
      amountPaid: invoice.amountPaid || 0,
      status: invoice.status,
    });
    setSelected(null);
    setError("");
    setModalOpen(true);
  }

  function updateItem(id, field, value) {
    setForm((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    }));
  }

  function addItem() {
    setForm((current) => ({
      ...current,
      items: [
        ...current.items,
        { id: Date.now(), description: "", quantity: 1, price: 0 },
      ],
    }));
  }

  function removeItem(id) {
    setForm((current) => ({
      ...current,
      items:
        current.items.length > 1
          ? current.items.filter((item) => item.id !== id)
          : current.items,
    }));
  }

  function saveInvoice(event) {
    event.preventDefault();
    setError("");

    if (!form.customer.trim() || !form.phone.trim()) {
      setError("Customer name and phone number are required.");
      return;
    }

    if (!form.issueDate || !form.dueDate) {
      setError("Issue date and due date are required.");
      return;
    }

    if (form.dueDate < form.issueDate) {
      setError("Due date cannot be earlier than the issue date.");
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

    const invoiceTotal = totals(form).total;

    if (Number(form.amountPaid) < 0 || Number(form.amountPaid) > invoiceTotal) {
      setError("The payment amount cannot exceed the invoice total.");
      return;
    }

    if (editingId) {
      setInvoices((current) =>
        current.map((invoice) =>
          invoice.id === editingId
            ? {
                ...invoice,
                ...form,
                amountPaid: Number(form.amountPaid),
                taxRate: Number(form.taxRate),
                items: form.items.map((item) => ({
                  ...item,
                  quantity: Number(item.quantity),
                  price: Number(item.price),
                })),
              }
            : invoice,
        ),
      );
    } else {
      const nextNumber = String(
        Math.max(
          0,
          ...invoices.map((invoice) => Number(invoice.id.split("-").at(-1))),
        ) + 1,
      ).padStart(3, "0");

      setInvoices((current) => [
        {
          id: `INV-2026-${nextNumber}`,
          ...form,
          taxRate: Number(form.taxRate),
          amountPaid: Number(form.amountPaid),
          items: form.items.map((item) => ({
            ...item,
            quantity: Number(item.quantity),
            price: Number(item.price),
          })),
        },
        ...current,
      ]);
    }

    setModalOpen(false);
  }

  function updateStatus(id, status) {
    setInvoices((current) =>
      current.map((invoice) =>
        invoice.id === id ? { ...invoice, status } : invoice,
      ),
    );

    setSelected((current) =>
      current?.id === id ? { ...current, status } : current,
    );
  }

  function recordPayment(invoice) {
    const amount = Number(paymentAmount);
    const balance = totals(invoice).balance;

    if (!Number.isFinite(amount) || amount <= 0 || amount > balance) {
      setError(
        `Enter an amount greater than zero and no more than ${money(balance)}.`,
      );
      return;
    }

    setInvoices((current) =>
      current.map((item) =>
        item.id === invoice.id
          ? {
              ...item,
              amountPaid: Number(item.amountPaid || 0) + amount,
              status: "Sent",
            }
          : item,
      ),
    );

    setSelected((current) =>
      current?.id === invoice.id
        ? {
            ...current,
            amountPaid: Number(current.amountPaid || 0) + amount,
            status: "Sent",
          }
        : current,
    );

    setPaymentAmount("");
    setError("");
  }

  function printInvoice(invoice) {
    const { subtotal, tax, total, paid, balance } = totals(invoice);
    const printWindow = window.open("", "_blank", "width=850,height=900");

    if (!printWindow) {
      setError("Allow pop-ups to print this invoice.");
      return;
    }

    const rows = invoice.items
      .map(
        (item) => `
          <tr>
            <td>${escapeHtml(item.description)}</td>
            <td>${item.quantity}</td>
            <td>${money(item.price)}</td>
            <td>${money(item.quantity * item.price)}</td>
          </tr>
        `,
      )
      .join("");

    printWindow.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>${escapeHtml(invoice.id)}</title>
          <style>
            body { font-family: Arial, sans-serif; color: #172033; padding: 48px; }
            header { display: flex; justify-content: space-between; border-bottom: 2px solid #2563eb; padding-bottom: 24px; }
            h1 { margin: 0; font-size: 28px; }
            h2 { margin-top: 36px; }
            .muted { color: #64748b; }
            table { width: 100%; border-collapse: collapse; margin-top: 24px; }
            th, td { text-align: left; padding: 13px 8px; border-bottom: 1px solid #e2e8f0; }
            .totals { width: 320px; margin: 28px 0 0 auto; }
            .totals div { display: flex; justify-content: space-between; padding: 7px 0; }
            .grand { font-size: 20px; font-weight: bold; border-top: 2px solid #172033; }
            @media print { body { padding: 0; } }
          </style>
        </head>
        <body>
          <header>
            <div>
              <h1>JB's Power Washing</h1>
              <p class="muted">Professional exterior cleaning</p>
            </div>
            <div>
              <h1>INVOICE</h1>
              <strong>${escapeHtml(invoice.id)}</strong>
            </div>
          </header>
          <h2>Bill to</h2>
          <strong>${escapeHtml(invoice.customer)}</strong>
          <p>${escapeHtml(invoice.email || "")}</p>
          <p>${escapeHtml(invoice.phone || "")}</p>
          <p>${escapeHtml(invoice.address || "")}</p>
          <p>Issued: ${dateLabel(invoice.issueDate)}</p>
          <p>Due: ${dateLabel(invoice.dueDate)}</p>
          <table>
            <thead><tr><th>Description</th><th>Qty</th><th>Unit price</th><th>Amount</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
          <div class="totals">
            <div><span>Subtotal</span><strong>${money(subtotal)}</strong></div>
            <div><span>Tax</span><strong>${money(tax)}</strong></div>
            <div class="grand"><span>Total</span><strong>${money(total)}</strong></div>
            <div><span>Paid</span><strong>${money(paid)}</strong></div>
            <div><span>Balance due</span><strong>${money(balance)}</strong></div>
          </div>
          <p style="margin-top:48px">${escapeHtml(invoice.notes || "Thank you for your business.")}</p>
          <script>window.onload = () => window.print();<\/script>
        </body>
      </html>
    `);

    printWindow.document.close();
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(
      /[&<>"']/g,
      (character) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[character],
    );
  }

  return (
    <section className="invoices-page">
      <div className="invoices-heading">
        <div>
          <span className="invoices-eyebrow">FINANCIAL MANAGEMENT</span>
          <h1>Invoices</h1>
          <p>
            Create invoices, track payments and manage outstanding balances.
          </p>
        </div>
        <button className="crm-primary-button" onClick={openCreate}>
          + Create invoice
        </button>
      </div>

      <div className="invoices-preview">
        <strong>Preview mode:</strong> Sample invoice data is temporary and
        resets when the page reloads.
      </div>

      <div className="invoices-stats">
        <article className="invoices-stat">
          <span>Total invoices</span>
          <strong>{stats.total}</strong>
          <small>All invoice records</small>
        </article>
        <article className="invoices-stat">
          <span>Outstanding</span>
          <strong>{money(stats.outstanding)}</strong>
          <small>Remaining balances</small>
        </article>
        <article className="invoices-stat">
          <span>Payments received</span>
          <strong>{money(stats.paid)}</strong>
          <small>Recorded payments</small>
        </article>
        <article className="invoices-stat">
          <span>Overdue invoices</span>
          <strong>{stats.overdue}</strong>
          <small>Past their due date</small>
        </article>
      </div>

      <div className="invoices-directory">
        <div className="invoices-directory-heading">
          <div>
            <h2>Invoice register</h2>
            <p>Review invoices and their payment status.</p>
          </div>
          <span>{filteredInvoices.length} results</span>
        </div>

        <div className="invoices-toolbar">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search invoice, customer or booking..."
          />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            {[
              "All",
              "Draft",
              "Sent",
              "Partially Paid",
              "Paid",
              "Overdue",
              "Cancelled",
            ].map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </div>

        <div className="invoices-table-wrap">
          <table className="invoices-table">
            <thead>
              <tr>
                <th>INVOICE</th>
                <th>CUSTOMER</th>
                <th>ISSUED</th>
                <th>TOTAL</th>
                <th>BALANCE</th>
                <th>STATUS</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td>
                    <button
                      className="invoice-id-button"
                      onClick={() => setSelected(invoice)}
                    >
                      {invoice.id}
                    </button>
                    <small>{invoice.bookingId || "No booking linked"}</small>
                  </td>
                  <td>
                    <strong>{invoice.customer}</strong>
                    <small>{invoice.email || invoice.phone}</small>
                  </td>
                  <td>{dateLabel(invoice.issueDate)}</td>
                  <td>{money(totals(invoice).total)}</td>
                  <td className="invoice-balance">
                    {money(totals(invoice).balance)}
                  </td>
                  <td>
                    <span className={statusClass(invoice.displayStatus)}>
                      {invoice.displayStatus}
                    </span>
                  </td>
                  <td>
                    <button
                      className="invoice-view-button"
                      onClick={() => setSelected(invoice)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredInvoices.length === 0 && (
            <div className="invoices-empty">
              <strong>No invoices found</strong>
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
        <DashboardModalOverlay
          className="invoices-overlay"
          onClose={() => setModalOpen(false)}
        >
          <section className="invoices-modal">
            <div className="invoices-modal-heading">
              <div className="invoices-title-lockup">
                <span className="invoices-modal-icon" aria-hidden="true">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M7 3.75h7l4 4v12.5H7a2 2 0 0 1-2-2v-12.5a2 2 0 0 1 2-2Z" />
                    <path d="M14 3.75v4h4M8.5 12h7M8.5 15.5h7" />
                  </svg>
                </span>
                <div className="invoices-title-copy">
                  <span className="invoices-eyebrow">
                    {editingId ? "UPDATE INVOICE" : "NEW INVOICE"}
                  </span>
                  <h2>{editingId ? "Edit invoice" : "Create an invoice"}</h2>
                  <p>
                    {editingId
                      ? "Update billing details and line items for this invoice."
                      : "Create a clear, itemized invoice for your customer."}
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={saveInvoice}>
              <div className="invoices-section-heading">
                <span aria-hidden="true">01</span>
                <div>
                  <h3>Customer & schedule</h3>
                  <p>Choose a booking and confirm the billing details.</p>
                </div>
              </div>

              <div className="invoices-form-grid">
                <label className="invoices-field invoices-field--full">
                  Link a booking
                  <select
                    value={form.bookingId}
                    onChange={(event) => openFromBooking(event.target.value)}
                  >
                    <option value="">No booking linked</option>
                    {bookings.map((booking) => (
                      <option key={booking.id} value={booking.id}>
                        {booking.id} — {booking.customer} — {booking.service}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="invoices-field">
                  Customer name *
                  <input
                    value={form.customer}
                    onChange={(event) =>
                      updateForm("customer", event.target.value)
                    }
                    required
                  />
                </label>
                <label className="invoices-field">
                  Phone number *
                  <input
                    value={form.phone}
                    onChange={(event) =>
                      updateForm("phone", event.target.value)
                    }
                    required
                  />
                </label>
                <label className="invoices-field">
                  Email address
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) =>
                      updateForm("email", event.target.value)
                    }
                  />
                </label>
                <label className="invoices-field">
                  Address
                  <input
                    value={form.address}
                    onChange={(event) =>
                      updateForm("address", event.target.value)
                    }
                  />
                </label>
                <label className="invoices-field">
                  Issue date *
                  <input
                    type="date"
                    value={form.issueDate}
                    onChange={(event) =>
                      updateForm("issueDate", event.target.value)
                    }
                    required
                  />
                </label>
                <label className="invoices-field">
                  Due date *
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(event) =>
                      updateForm("dueDate", event.target.value)
                    }
                    required
                  />
                </label>
              </div>

              <div className="invoices-items-heading">
                <div className="invoices-section-heading invoices-section-heading--compact">
                  <span aria-hidden="true">02</span>
                  <div>
                    <h3>Invoice line items</h3>
                    <p>Itemize the work and pricing on this invoice.</p>
                  </div>
                </div>
                <div className="invoices-items-controls">
                  <span>
                    {form.items.length}{" "}
                    {form.items.length === 1 ? "item" : "items"}
                  </span>
                  <button type="button" onClick={addItem}>
                    + Add item
                  </button>
                </div>
              </div>

              {form.items.map((item, index) => (
                <div className="invoices-line-item" key={item.id}>
                  <label>
                    Description
                    <input
                      value={item.description}
                      onChange={(event) =>
                        updateItem(item.id, "description", event.target.value)
                      }
                      required
                    />
                  </label>
                  <label>
                    Quantity
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={item.quantity}
                      onChange={(event) =>
                        updateItem(item.id, "quantity", event.target.value)
                      }
                      required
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
                      required
                    />
                  </label>
                  <button
                    type="button"
                    className="invoice-remove-item"
                    onClick={() => removeItem(item.id)}
                    disabled={form.items.length === 1}
                    aria-label={`Remove item ${index + 1}`}
                  >
                    ×
                  </button>
                </div>
              ))}

              <div className="invoices-section-heading invoices-section-heading--payment">
                <span aria-hidden="true">03</span>
                <div>
                  <h3>Payment & summary</h3>
                  <p>Apply tax, record payments and review the balance.</p>
                </div>
              </div>

              <div className="invoices-form-grid invoices-form-bottom">
                <label className="invoices-field">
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
                <label className="invoices-field">
                  Amount already paid ($)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.amountPaid}
                    onChange={(event) =>
                      updateForm("amountPaid", event.target.value)
                    }
                  />
                </label>
              </div>

              <label className="invoices-field invoices-notes-field">
                Notes
                <textarea
                  rows="3"
                  value={form.notes}
                  onChange={(event) => updateForm("notes", event.target.value)}
                  placeholder="Payment instructions or customer notes..."
                />
              </label>

              <div className="invoices-total-preview">
                <div>
                  <span>Subtotal</span>
                  <strong>{money(totals(form).subtotal)}</strong>
                </div>
                <div>
                  <span>Tax</span>
                  <strong>{money(totals(form).tax)}</strong>
                </div>
                <div>
                  <span>Total</span>
                  <strong>{money(totals(form).total)}</strong>
                </div>
                <div>
                  <span>Paid</span>
                  <strong>{money(totals(form).paid)}</strong>
                </div>
                <div className="invoices-grand-total">
                  <span>Balance due</span>
                  <strong>{money(totals(form).balance)}</strong>
                </div>
              </div>

              {error && <p className="invoices-form-error">{error}</p>}

              <div className="invoices-form-actions">
                <button type="button" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="crm-primary-button">
                  {editingId ? "Save changes" : "Create invoice"}
                </button>
              </div>
            </form>
          </section>
        </DashboardModalOverlay>
      )}

      {selected && (
        <DashboardModalOverlay
          className="invoices-overlay"
          onClose={() => {
            setSelected(null);
            setError("");
          }}
        >
          <aside className="invoices-detail-panel">
            <div className="invoices-modal-heading">
              <div>
                <span className="invoices-eyebrow">INVOICE DETAILS</span>
                <h2>{selected.id}</h2>
                <span className={statusClass(effectiveStatus(selected))}>
                  {effectiveStatus(selected)}
                </span>
              </div>
            </div>

            <div className="invoices-detail-section">
              <h3>Customer</h3>
              <strong>{selected.customer}</strong>
              <p>{selected.email || "No email recorded"}</p>
              <p>{selected.phone}</p>
              <p>{selected.address}</p>
              {selected.bookingId && <p>Booking: {selected.bookingId}</p>}
            </div>

            <div className="invoices-detail-section">
              <h3>Invoice items</h3>
              {selected.items.map((item) => (
                <div className="invoice-detail-item" key={item.id}>
                  <span>
                    {item.description} × {item.quantity}
                  </span>
                  <strong>{money(item.quantity * item.price)}</strong>
                </div>
              ))}
              <div className="invoice-detail-item">
                <span>Subtotal</span>
                <strong>{money(totals(selected).subtotal)}</strong>
              </div>
              <div className="invoice-detail-item">
                <span>Tax</span>
                <strong>{money(totals(selected).tax)}</strong>
              </div>
              <div className="invoice-detail-item">
                <span>Total</span>
                <strong>{money(totals(selected).total)}</strong>
              </div>
              <div className="invoice-detail-item">
                <span>Paid</span>
                <strong>{money(totals(selected).paid)}</strong>
              </div>
              <div className="invoice-detail-item invoice-detail-total">
                <span>Balance due</span>
                <strong>{money(totals(selected).balance)}</strong>
              </div>
            </div>

            <div className="invoices-detail-section">
              <h3>Dates</h3>
              <p>Issued: {dateLabel(selected.issueDate)}</p>
              <p>Due: {dateLabel(selected.dueDate)}</p>
              <p>{selected.notes || "No additional notes."}</p>
            </div>

            {effectiveStatus(selected) !== "Paid" &&
              effectiveStatus(selected) !== "Cancelled" && (
                <div className="invoices-detail-section">
                  <h3>Record a payment</h3>
                  <div className="invoice-payment-entry">
                    <input
                      type="number"
                      min="0.01"
                      max={totals(selected).balance}
                      step="0.01"
                      placeholder="Payment amount ($)"
                      value={paymentAmount}
                      onChange={(event) => {
                        setPaymentAmount(event.target.value);
                        setError("");
                      }}
                    />
                    <button onClick={() => recordPayment(selected)}>
                      Record
                    </button>
                  </div>
                  {error && <p className="invoices-form-error">{error}</p>}
                </div>
              )}

            <div className="invoices-detail-actions">
              <button onClick={() => printInvoice(selected)}>
                Print invoice
              </button>
              {effectiveStatus(selected) !== "Paid" &&
                effectiveStatus(selected) !== "Cancelled" && (
                  <button onClick={() => openEdit(selected)}>
                    Edit invoice
                  </button>
                )}
              {["Draft", "Sent"].includes(selected.status) && (
                <button onClick={() => updateStatus(selected.id, "Sent")}>
                  Mark as sent
                </button>
              )}
              {effectiveStatus(selected) !== "Paid" &&
                effectiveStatus(selected) !== "Cancelled" && (
                  <button
                    className="invoice-cancel-button"
                    onClick={() => updateStatus(selected.id, "Cancelled")}
                  >
                    Cancel invoice
                  </button>
                )}
            </div>
          </aside>
        </DashboardModalOverlay>
      )}
    </section>
  );
}
