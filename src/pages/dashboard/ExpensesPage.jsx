import OperationsModule from "./OperationsModule.jsx";

const initial = [
  {
    id: "EXP-001",
    description: "Pressure washing detergent",
    category: "Supplies",
    vendor: "CleanPro Supply",
    date: "2026-12-02",
    amount: 145.5,
    paymentMethod: "Card",
    recurring: "No",
    notes: "Bulk cleaning supplies",
  },
  {
    id: "EXP-002",
    description: "Commercial vehicle fuel",
    category: "Fuel",
    vendor: "Shell",
    date: "2026-12-03",
    amount: 92,
    paymentMethod: "Card",
    recurring: "No",
    notes: "",
  },
  {
    id: "EXP-003",
    description: "Business insurance",
    category: "Insurance",
    vendor: "Business Insurance Co.",
    date: "2026-12-01",
    amount: 185,
    paymentMethod: "Bank Transfer",
    recurring: "Yes",
    notes: "Monthly premium",
  },
];

const config = {
  idPrefix: "EXP",
  eyebrow: "FINANCIAL MANAGEMENT",
  title: "Expenses",
  singular: "Expense",
  description:
    "Track operating costs, monitor spending and keep business expenses organised.",
  createLabel: "Add expense",
  searchPlaceholder: "Search expenses, vendors or categories...",
  searchFields: ["description", "category", "vendor", "id"],
  filterField: "category",
  filters: [
    "Supplies",
    "Fuel",
    "Equipment",
    "Insurance",
    "Marketing",
    "Utilities",
    "Other",
  ],
  dateField: "date",
  emptyIcon: "＄",
  initial,
  columns: [
    { key: "description", label: "Expense", primary: true },
    { key: "category", label: "Category" },
    { key: "vendor", label: "Vendor" },
    { key: "date", label: "Date", format: "date" },
    { key: "amount", label: "Amount", format: "money" },
    { key: "recurring", label: "Recurring" },
  ],
  fields: [
    { name: "description", label: "Expense description", required: true },
    {
      name: "category",
      label: "Category",
      type: "select",
      required: true,
      options: [
        "Supplies",
        "Fuel",
        "Equipment",
        "Insurance",
        "Marketing",
        "Utilities",
        "Other",
      ],
    },
    { name: "vendor", label: "Vendor / Supplier", required: true },
    { name: "date", label: "Expense date", type: "date", required: true },
    {
      name: "amount",
      label: "Amount (USD)",
      type: "number",
      min: "0.01",
      step: "0.01",
      required: true,
      money: true,
    },
    {
      name: "paymentMethod",
      label: "Payment method",
      type: "select",
      options: ["Card", "Cash", "Bank Transfer", "Check", "Other"],
    },
    {
      name: "recurring",
      label: "Recurring expense",
      type: "select",
      options: ["No", "Yes"],
    },
    { name: "notes", label: "Notes", type: "textarea" },
  ],
  getStats: (records) => {
    const month = new Date().toISOString().slice(0, 7);
    const monthly = records.filter((item) => item.date?.startsWith(month));
    const total = records.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0,
    );
    const monthlyTotal = monthly.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0,
    );

    return [
      {
        label: "Total expenses",
        value: `$${total.toLocaleString("en-US", { maximumFractionDigits: 2 })}`,
        description: "All recorded expenses",
      },
      {
        label: "This month",
        value: `$${monthlyTotal.toLocaleString("en-US", { maximumFractionDigits: 2 })}`,
        description: "Current calendar month",
      },
      {
        label: "Expense records",
        value: records.length,
        description: "Across all categories",
      },
      {
        label: "Recurring costs",
        value: records.filter((item) => item.recurring === "Yes").length,
        description: "Marked as recurring",
      },
    ];
  },
};

export default function ExpensesPage() {
  return <OperationsModule config={config} />;
}
