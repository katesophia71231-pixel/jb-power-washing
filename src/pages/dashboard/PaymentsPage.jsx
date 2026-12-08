import { useMemo, useState } from "react";
import { useInvoices } from "../../app/providers/InvoiceProvider.jsx";
import DashboardModalOverlay from "../../components/common/DashboardModalOverlay.jsx";

const money = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    Number(value) || 0,
  );

function invoiceTotal(invoice) {
  const subtotal = (invoice.items || []).reduce(
    (sum, item) => sum + Number(item.quantity || 0) * Number(item.price || 0),
    0,
  );
  return subtotal + subtotal * (Number(invoice.taxRate || 0) / 100);
}

function statusOf(invoice) {
  const total = invoiceTotal(invoice);
  const paid = Number(invoice.amountPaid || 0);
  if (invoice.status === "Cancelled" || invoice.status === "Draft")
    return invoice.status;
  if (total > 0 && paid >= total) return "Paid";
  if (paid > 0) return "Partially Paid";
  if (
    invoice.dueDate &&
    invoice.dueDate < new Date().toISOString().slice(0, 10)
  )
    return "Overdue";
  return invoice.status;
}

export default function PaymentsPage() {
  const { invoices, setInvoices } = useInvoices();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("Bank transfer");
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState("");

  const records = useMemo(
    () =>
      invoices.map((invoice) => {
        const total = invoiceTotal(invoice);
        const paid = Number(invoice.amountPaid || 0);
        return {
          ...invoice,
          total,
          paid,
          balance: Math.max(0, total - paid),
          displayStatus: statusOf(invoice),
        };
      }),
    [invoices],
  );

  const eligible = records.filter(
    (invoice) =>
      !["Draft", "Cancelled", "Paid"].includes(invoice.displayStatus),
  );
  const filtered = records.filter((invoice) => {
    const query = search.toLowerCase();
    return (
      (!query ||
        [
          invoice.id,
          invoice.customer,
          invoice.email || "",
          invoice.bookingId || "",
        ].some((value) => value.toLowerCase().includes(query))) &&
      (filter === "All" || invoice.displayStatus === filter)
    );
  });

  const totalCollected = records.reduce(
    (sum, invoice) => sum + invoice.paid,
    0,
  );
  const outstanding = records.reduce(
    (sum, invoice) => sum + invoice.balance,
    0,
  );
  const paidInvoices = records.filter(
    (invoice) => invoice.displayStatus === "Paid",
  ).length;

  function openPayment(invoice) {
    setSelected(invoice);
    setAmount(invoice.balance.toFixed(2));
    setMethod("Bank transfer");
    setReference("");
    setError("");
    setConfirmation("");
  }

  function recordPayment(event) {
    event.preventDefault();
    const value = Number(amount);
    if (!selected) return;
    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter a payment amount greater than zero.");
      return;
    }
    if (value > selected.balance + 0.001) {
      setError("The payment cannot exceed the remaining invoice balance.");
      return;
    }

    setInvoices((current) =>
      current.map((invoice) => {
        if (invoice.id !== selected.id) return invoice;
        const nextPaid = Number(invoice.amountPaid || 0) + value;
        const subtotal = (invoice.items || []).reduce(
          (sum, item) =>
            sum + Number(item.quantity || 0) * Number(item.price || 0),
          0,
        );
        const total =
          subtotal + subtotal * (Number(invoice.taxRate || 0) / 100);
        return {
          ...invoice,
          amountPaid: nextPaid,
          status: nextPaid >= total ? "Paid" : "Partially Paid",
        };
      }),
    );

    setConfirmation(
      `${money(value)} recorded against ${selected.id} as ${method.toLowerCase()}.`,
    );
    setSelected(null);
  }

  return (
    <div className="ops-page">
      <header className="ops-heading">
        <div>
          <span className="ops-eyebrow">FINANCIAL OPERATIONS</span>
          <h1>Payments</h1>
          <p>
            Track invoice payments, outstanding balances and collection status.
          </p>
        </div>
      </header>
      <div className="ops-notice">
        <strong>Preview mode</strong>
        <span>
          Recording a payment updates the linked invoice in this session. No
          money is charged and no payment gateway is connected.
        </span>
      </div>

      {confirmation && (
        <div className="ops-success">
          <strong>Payment recorded in preview</strong>
          <span>{confirmation}</span>
          <button onClick={() => setConfirmation("")}>×</button>
        </div>
      )}

      <section className="ops-stats">
        <article>
          <span>Total collected</span>
          <strong>{money(totalCollected)}</strong>
          <small>Recorded against invoices</small>
        </article>
        <article>
          <span>Outstanding balance</span>
          <strong>{money(outstanding)}</strong>
          <small>Remaining invoice balances</small>
        </article>
        <article>
          <span>Paid invoices</span>
          <strong>{paidInvoices}</strong>
          <small>Fully settled invoices</small>
        </article>
        <article>
          <span>Awaiting payment</span>
          <strong>{eligible.length}</strong>
          <small>Invoices with a balance</small>
        </article>
      </section>

      <section className="ops-panel">
        <div className="ops-panel-heading">
          <div>
            <h2>Payment ledger</h2>
            <p>
              Payments are currently represented by amounts recorded on
              invoices.
            </p>
          </div>
          <span className="ops-count">{filtered.length} invoices</span>
        </div>
        <div className="ops-toolbar">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search invoice, customer or booking..."
            aria-label="Search payments"
          />
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter payment status"
          >
            <option>All</option>
            <option>Paid</option>
            <option>Partially Paid</option>
            <option>Sent</option>
            <option>Overdue</option>
            <option>Draft</option>
            <option>Cancelled</option>
          </select>
        </div>
        <div className="ops-table-wrap">
          <table className="ops-table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Customer</th>
                <th>Invoice total</th>
                <th>Paid</th>
                <th>Balance</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((invoice) => (
                <tr key={invoice.id}>
                  <td>
                    <strong>{invoice.id}</strong>
                    <small className="ops-cell-sub">
                      {invoice.bookingId || "No linked booking"}
                    </small>
                  </td>
                  <td>
                    <span className="ops-cell-main">{invoice.customer}</span>
                    <small className="ops-cell-sub">{invoice.email}</small>
                  </td>
                  <td className="ops-money">{money(invoice.total)}</td>
                  <td className="ops-money">{money(invoice.paid)}</td>
                  <td className="ops-money">{money(invoice.balance)}</td>
                  <td>
                    <span
                      className={`ops-status ${invoice.displayStatus === "Paid" ? "is-active" : invoice.displayStatus === "Overdue" ? "is-overdue" : "is-pending"}`}
                    >
                      {invoice.displayStatus}
                    </span>
                  </td>
                  <td>
                    {invoice.balance > 0 &&
                    !["Draft", "Cancelled"].includes(invoice.displayStatus) ? (
                      <button
                        className="ops-text-button"
                        onClick={() => openPayment(invoice)}
                      >
                        Record payment
                      </button>
                    ) : (
                      <span className="ops-cell-sub">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && (
            <div className="ops-empty">
              <strong>No matching invoices</strong>
              <p>Try changing your search or status filter.</p>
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

      <section className="ops-payment-note">
        <div>
          <span className="ops-eyebrow">PAYMENT INTEGRATION</span>
          <h2>Online payments are not connected yet</h2>
          <p>
            This screen records manual payment entries against invoice balances.
            A payment provider, transaction verification, receipts and secure
            webhook handling will be part of the backend integration phase.
          </p>
        </div>
        <span className="ops-integration-icon">↗</span>
      </section>

      {selected && (
        <DashboardModalOverlay
          className="ops-overlay"
          onClose={() => setSelected(null)}
        >
          <section
            className="ops-modal ops-payment-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="ops-modal-heading">
              <div>
                <span className="ops-eyebrow">PAYMENT ENTRY</span>
                <h2>Record a payment</h2>
                <p>
                  {selected.customer} · {selected.id}
                </p>
              </div>
            </div>
            <div className="ops-payment-summary">
              <div>
                <small>Invoice total</small>
                <strong>{money(selected.total)}</strong>
              </div>
              <div>
                <small>Already paid</small>
                <strong>{money(selected.paid)}</strong>
              </div>
              <div>
                <small>Remaining balance</small>
                <strong>{money(selected.balance)}</strong>
              </div>
            </div>
            <form onSubmit={recordPayment}>
              <label>
                Payment amount ($)
                <input
                  type="number"
                  min="0.01"
                  max={selected.balance}
                  step="0.01"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  required
                />
              </label>
              <label>
                Payment method
                <select
                  value={method}
                  onChange={(event) => setMethod(event.target.value)}
                >
                  <option>Bank transfer</option>
                  <option>Cash</option>
                  <option>Check</option>
                  <option>Card (recorded externally)</option>
                  <option>Other</option>
                </select>
              </label>
              <label>
                Reference / transaction note{" "}
                <input
                  value={reference}
                  onChange={(event) => setReference(event.target.value)}
                  placeholder="Optional reference"
                />
              </label>
              {error && <p className="ops-error">{error}</p>}
              <p className="ops-preview-disclaimer">
                This creates a preview record only. It does not process or
                transfer money. Method: {method}
                {reference ? ` · Reference: ${reference}` : ""}.
              </p>
              <div className="ops-form-actions">
                <button
                  type="button"
                  className="ops-secondary"
                  onClick={() => setSelected(null)}
                >
                  Cancel
                </button>
                <button className="ops-primary">Record payment</button>
              </div>
            </form>
          </section>
        </DashboardModalOverlay>
      )}
    </div>
  );
}
