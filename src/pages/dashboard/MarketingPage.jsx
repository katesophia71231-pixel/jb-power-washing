import OperationsModule from "./OperationsModule.jsx";

const initial = [
  {
    id: "MKT-001",
    name: "Winter Driveway Refresh",
    type: "Seasonal Promotion",
    channel: "Email",
    audience: "Existing customers",
    startDate: "2026-12-01",
    endDate: "2026-12-20",
    budget: 150,
    status: "Active",
    notes: "Promote driveway cleaning before the holiday period.",
  },
  {
    id: "MKT-002",
    name: "Neighbourhood Referral",
    type: "Referral",
    channel: "Social Media",
    audience: "Local homeowners",
    startDate: "2026-11-15",
    endDate: "2026-12-31",
    budget: 75,
    status: "Active",
    notes: "Encourage existing customers to refer neighbours.",
  },
  {
    id: "MKT-003",
    name: "Autumn Property Care",
    type: "Seasonal Promotion",
    channel: "Flyer",
    audience: "Local homeowners",
    startDate: "2026-10-01",
    endDate: "2026-11-15",
    budget: 100,
    status: "Completed",
    notes: "Previous seasonal campaign.",
  },
];

const config = {
  idPrefix: "MKT",
  eyebrow: "GROWTH & CUSTOMER ENGAGEMENT",
  title: "Marketing",
  singular: "Campaign",
  description:
    "Organise promotions, outreach campaigns and customer acquisition activities.",
  createLabel: "Create campaign",
  searchPlaceholder: "Search campaigns, channels or audiences...",
  searchFields: ["name", "type", "channel", "audience", "id"],
  filterField: "status",
  filters: ["Draft", "Scheduled", "Active", "Paused", "Completed"],
  dateField: "startDate",
  emptyIcon: "↗",
  initial,
  columns: [
    { key: "name", label: "Campaign", primary: true },
    { key: "type", label: "Type" },
    { key: "channel", label: "Channel" },
    { key: "audience", label: "Audience" },
    { key: "startDate", label: "Start date", format: "date" },
    { key: "budget", label: "Budget", format: "money" },
    { key: "status", label: "Status", format: "status" },
  ],
  fields: [
    { name: "name", label: "Campaign name", required: true },
    {
      name: "type",
      label: "Campaign type",
      type: "select",
      required: true,
      options: [
        "Seasonal Promotion",
        "Referral",
        "Discount",
        "Awareness",
        "Retention",
        "Other",
      ],
    },
    {
      name: "channel",
      label: "Marketing channel",
      type: "select",
      required: true,
      options: ["Email", "Social Media", "Flyer", "Website", "SMS", "Other"],
    },
    { name: "audience", label: "Target audience", required: true },
    { name: "startDate", label: "Start date", type: "date", required: true },
    { name: "endDate", label: "End date", type: "date" },
    {
      name: "budget",
      label: "Budget (USD)",
      type: "number",
      min: "0",
      step: "0.01",
      money: true,
    },
    {
      name: "status",
      label: "Campaign status",
      type: "select",
      required: true,
      options: ["Draft", "Scheduled", "Active", "Paused", "Completed"],
    },
    { name: "notes", label: "Campaign notes", type: "textarea" },
  ],
  prepareRecord: (record) => ({
    budget: Number(record.budget || 0),
  }),
  getStats: (records) => [
    {
      label: "Total campaigns",
      value: records.length,
      description: "Campaigns in your workspace",
    },
    {
      label: "Active campaigns",
      value: records.filter((item) => item.status === "Active").length,
      description: "Currently marked active",
    },
    {
      label: "Scheduled",
      value: records.filter((item) => item.status === "Scheduled").length,
      description: "Planned campaigns",
    },
    {
      label: "Planned budget",
      value: `$${records.reduce((sum, item) => sum + Number(item.budget || 0), 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`,
      description: "Combined recorded budgets",
    },
  ],
};

export default function MarketingPage() {
  return <OperationsModule config={config} />;
}
