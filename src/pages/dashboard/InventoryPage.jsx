import OperationsModule from "./OperationsModule.jsx";

const initial = [
  {
    id: "INV-001",
    name: "Surface cleaner detergent",
    category: "Cleaning Chemicals",
    quantity: 8,
    unit: "Gallons",
    reorderLevel: 5,
    supplier: "CleanPro Supply",
    unitCost: 24.5,
    location: "Storage room",
    notes: "General surface cleaning",
  },
  {
    id: "INV-002",
    name: "Pressure washer hose",
    category: "Parts",
    quantity: 2,
    unit: "Units",
    reorderLevel: 3,
    supplier: "Power Equipment Co.",
    unitCost: 89,
    location: "Equipment shelf",
    notes: "",
  },
  {
    id: "INV-003",
    name: "Protective gloves",
    category: "Safety",
    quantity: 24,
    unit: "Pairs",
    reorderLevel: 10,
    supplier: "Safety First",
    unitCost: 6.5,
    location: "Storage room",
    notes: "",
  },
];

const config = {
  idPrefix: "STK",
  eyebrow: "BUSINESS OPERATIONS",
  title: "Inventory",
  singular: "Inventory item",
  description:
    "Monitor supplies, track stock levels and identify items that need replenishing.",
  createLabel: "Add item",
  searchPlaceholder: "Search inventory or suppliers...",
  searchFields: ["name", "category", "supplier", "id"],
  filterField: "category",
  filters: ["Cleaning Chemicals", "Parts", "Safety", "Accessories", "Other"],
  emptyIcon: "▤",
  initial,
  columns: [
    { key: "name", label: "Item", primary: true },
    { key: "category", label: "Category" },
    { key: "quantity", label: "In stock" },
    { key: "unit", label: "Unit" },
    { key: "reorderLevel", label: "Reorder at" },
    { key: "supplier", label: "Supplier" },
    { key: "unitCost", label: "Unit cost", format: "money" },
  ],
  fields: [
    { name: "name", label: "Item name", required: true },
    {
      name: "category",
      label: "Category",
      type: "select",
      required: true,
      options: [
        "Cleaning Chemicals",
        "Parts",
        "Safety",
        "Accessories",
        "Other",
      ],
    },
    {
      name: "quantity",
      label: "Current quantity",
      type: "number",
      min: "0",
      step: "1",
      required: true,
    },
    {
      name: "unit",
      label: "Unit",
      type: "select",
      required: true,
      options: [
        "Units",
        "Gallons",
        "Litres",
        "Bottles",
        "Pairs",
        "Boxes",
        "Rolls",
      ],
    },
    {
      name: "reorderLevel",
      label: "Reorder threshold",
      type: "number",
      min: "0",
      step: "1",
      required: true,
    },
    { name: "supplier", label: "Supplier", required: true },
    {
      name: "unitCost",
      label: "Unit cost (USD)",
      type: "number",
      min: "0",
      step: "0.01",
      money: true,
    },
    { name: "location", label: "Storage location" },
    { name: "notes", label: "Notes", type: "textarea" },
  ],
  prepareRecord: (record) => ({
    quantity: Number(record.quantity),
    reorderLevel: Number(record.reorderLevel),
    unitCost: Number(record.unitCost),
  }),
  getStats: (records) => {
    const low = records.filter(
      (item) => Number(item.quantity) <= Number(item.reorderLevel),
    );
    const value = records.reduce(
      (sum, item) =>
        sum + Number(item.quantity || 0) * Number(item.unitCost || 0),
      0,
    );

    return [
      {
        label: "Inventory items",
        value: records.length,
        description: "Unique catalogue items",
      },
      {
        label: "Low stock",
        value: low.length,
        description: "At or below reorder threshold",
      },
      {
        label: "Units on hand",
        value: records.reduce(
          (sum, item) => sum + Number(item.quantity || 0),
          0,
        ),
        description: "Combined recorded quantity",
      },
      {
        label: "Stock value",
        value: `$${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`,
        description: "Estimated value at unit cost",
      },
    ];
  },
};

export default function InventoryPage() {
  return (
    <>
      <OperationsModule config={config} />
    </>
  );
}
