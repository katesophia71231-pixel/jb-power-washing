import OperationsModule from "./OperationsModule.jsx";

const initial = [
  {
    id: "EQ-001",
    name: "Commercial pressure washer",
    category: "Pressure Washer",
    serialNumber: "PW-2024-018",
    condition: "Good",
    status: "Active",
    purchaseDate: "2024-06-15",
    maintenanceDate: "2026-12-18",
    supplier: "Power Equipment Co.",
    notes: "Main commercial unit",
  },
  {
    id: "EQ-002",
    name: "Surface cleaning attachment",
    category: "Attachment",
    serialNumber: "SA-2025-009",
    condition: "Excellent",
    status: "Active",
    purchaseDate: "2025-03-10",
    maintenanceDate: "2027-01-12",
    supplier: "CleanPro Supply",
    notes: "",
  },
  {
    id: "EQ-003",
    name: "Water recovery unit",
    category: "Recovery Equipment",
    serialNumber: "WR-2023-004",
    condition: "Fair",
    status: "Maintenance",
    purchaseDate: "2023-09-20",
    maintenanceDate: "2026-12-03",
    supplier: "Industrial Cleaning Ltd.",
    notes: "Inspection required",
  },
];

const config = {
  idPrefix: "EQ",
  eyebrow: "ASSET MANAGEMENT",
  title: "Equipment",
  singular: "Equipment asset",
  description:
    "Manage business equipment, monitor its condition and keep maintenance schedules visible.",
  createLabel: "Register equipment",
  searchPlaceholder: "Search equipment, serial numbers or suppliers...",
  searchFields: ["name", "category", "serialNumber", "supplier", "id"],
  filterField: "status",
  filters: ["Active", "Maintenance", "Inactive", "Retired"],
  dateField: "purchaseDate",
  emptyIcon: "⚙",
  initial,
  columns: [
    { key: "name", label: "Equipment", primary: true },
    { key: "category", label: "Type" },
    { key: "serialNumber", label: "Serial number" },
    { key: "condition", label: "Condition", format: "status" },
    { key: "status", label: "Status", format: "status" },
    { key: "maintenanceDate", label: "Next maintenance", format: "date" },
  ],
  fields: [
    { name: "name", label: "Equipment name", required: true },
    {
      name: "category",
      label: "Equipment type",
      type: "select",
      required: true,
      options: [
        "Pressure Washer",
        "Vehicle",
        "Attachment",
        "Recovery Equipment",
        "Safety Equipment",
        "Other",
      ],
    },
    { name: "serialNumber", label: "Serial number" },
    {
      name: "condition",
      label: "Condition",
      type: "select",
      required: true,
      options: ["Excellent", "Good", "Fair", "Poor"],
    },
    {
      name: "status",
      label: "Operational status",
      type: "select",
      required: true,
      options: ["Active", "Maintenance", "Inactive", "Retired"],
    },
    { name: "purchaseDate", label: "Purchase date", type: "date" },
    { name: "maintenanceDate", label: "Next maintenance date", type: "date" },
    { name: "supplier", label: "Supplier / Manufacturer" },
    { name: "notes", label: "Maintenance history and notes", type: "textarea" },
  ],
  getStats: (records) => {
    const today = new Date().toISOString().slice(0, 10);
    const upcomingLimit = new Date();
    upcomingLimit.setDate(upcomingLimit.getDate() + 30);
    const limit = upcomingLimit.toISOString().slice(0, 10);

    return [
      {
        label: "Registered assets",
        value: records.length,
        description: "Equipment in the register",
      },
      {
        label: "Active equipment",
        value: records.filter((item) => item.status === "Active").length,
        description: "Currently marked operational",
      },
      {
        label: "In maintenance",
        value: records.filter((item) => item.status === "Maintenance").length,
        description: "Currently under maintenance",
      },
      {
        label: "Maintenance due",
        value: records.filter(
          (item) =>
            item.maintenanceDate &&
            item.maintenanceDate <= limit &&
            item.status !== "Retired",
        ).length,
        description: "Due or scheduled within 30 days",
      },
    ];
  },
};

export default function EquipmentPage() {
  return <OperationsModule config={config} />;
}
