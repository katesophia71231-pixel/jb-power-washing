import { createContext, useContext, useState } from "react";

const initialInvoices = [
  {
    id: "INV-2026-001",
    bookingId: "BK-2026-001",
    customer: "Michael Anderson",
    email: "michael@example.com",
    phone: "+1 (555) 012-4831",
    address: "124 Oak Street, Austin, TX",
    issueDate: "2026-12-05",
    dueDate: "2026-12-12",
    taxRate: 8,
    notes: "Thank you for choosing JB's Power Washing.",
    items: [
      { id: 1, description: "Driveway cleaning", quantity: 1, price: 180 },
    ],
    amountPaid: 0,
    status: "Sent",
  },
  {
    id: "INV-2026-002",
    bookingId: "BK-2026-002",
    customer: "Sarah Mitchell",
    email: "sarah@example.com",
    phone: "+1 (555) 019-2240",
    address: "82 Lakeview Drive, Austin, TX",
    issueDate: "2026-12-05",
    dueDate: "2026-12-12",
    taxRate: 8,
    notes: "",
    items: [{ id: 1, description: "House washing", quantity: 1, price: 320 }],
    amountPaid: 100,
    status: "Partially Paid",
  },
  {
    id: "INV-2026-003",
    bookingId: "",
    customer: "Robert Taylor",
    email: "robert@example.com",
    phone: "+1 (555) 018-7721",
    address: "600 Market Street, Austin, TX",
    issueDate: "2026-12-01",
    dueDate: "2026-12-04",
    taxRate: 8,
    notes: "",
    items: [
      { id: 1, description: "Concrete cleaning", quantity: 1, price: 260 },
    ],
    amountPaid: 0,
    status: "Overdue",
  },
];

const InvoiceContext = createContext(null);

export function InvoiceProvider({ children }) {
  const [invoices, setInvoices] = useState(initialInvoices);

  return (
    <InvoiceContext.Provider value={{ invoices, setInvoices }}>
      {children}
    </InvoiceContext.Provider>
  );
}

export function useInvoices() {
  const context = useContext(InvoiceContext);

  if (!context) {
    throw new Error("useInvoices must be used inside InvoiceProvider.");
  }

  return context;
}
