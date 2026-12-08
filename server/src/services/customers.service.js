import { pool } from "../config/database.js";
import { createWorkspaceNotification } from "./notifications.service.js";

export class CustomersError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "CustomersError";
    this.statusCode = statusCode;
  }
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function validateId(id) {
  if (!UUID_PATTERN.test(id)) {
    throw new CustomersError("Customer not found.", 404);
  }
}

function cleanString(value, field, maxLength, required = false) {
  if (typeof value !== "string") {
    if (required) throw new CustomersError(`${field} is required.`);
    if (value === null || value === undefined) return null;
    throw new CustomersError(`${field} must be text.`);
  }

  const cleaned = value.trim();

  if (required && !cleaned) {
    throw new CustomersError(`${field} is required.`);
  }

  if (cleaned.length > maxLength) {
    throw new CustomersError(
      `${field} must be ${maxLength} characters or fewer.`,
    );
  }

  return cleaned || null;
}

function normalizeCustomerInput(body, partial = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new CustomersError("A valid request body is required.");
  }

  const allowed = [
    "name",
    "email",
    "phone",
    "address",
    "type",
    "status",
    "notes",
  ];

  for (const key of Object.keys(body)) {
    if (!allowed.includes(key)) {
      throw new CustomersError(`Unknown field: ${key}.`);
    }
  }

  const result = {};

  if (!partial || "name" in body) {
    const name = cleanString(body.name, "Name", 160, true);
    const parts = name.split(/\s+/);

    result.first_name = parts.shift();
    result.last_name = parts.join(" ") || "";
  }

  if (!partial || "email" in body) {
    const email = cleanString(body.email, "Email", 254);

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new CustomersError("Enter a valid email address.");
    }

    result.email = email?.toLowerCase() || null;
  }

  if (!partial || "phone" in body) {
    result.phone = cleanString(body.phone, "Phone", 30, true);
  }

  if (!partial || "address" in body) {
    result.address_line1 = cleanString(body.address, "Address", 200);
  }

  if (!partial || "type" in body) {
    const type = cleanString(
      body.type,
      "Customer type",
      20,
      true,
    ).toLowerCase();

    if (!["residential", "commercial"].includes(type)) {
      throw new CustomersError(
        "Customer type must be Residential or Commercial.",
      );
    }

    result.customer_type = type;
  }

  if (!partial || "status" in body) {
    const status = cleanString(body.status, "Status", 20, true).toLowerCase();

    if (!["active", "lead", "inactive"].includes(status)) {
      throw new CustomersError("Status must be Active, Lead, or Inactive.");
    }

    result.customer_status = status;
  }

  if (!partial || "notes" in body) {
    result.notes = cleanString(body.notes, "Notes", 5000);
  }

  return result;
}

function mapCustomer(row) {
  const titleCase = (value) =>
    value ? value.charAt(0).toUpperCase() + value.slice(1) : "";

  return {
    id: row.id,
    customerCode: `CUS-${row.id.slice(0, 6).toUpperCase()}`,
    name: [row.first_name, row.last_name].filter(Boolean).join(" "),
    email: row.email || "",
    phone: row.phone || "",
    address: [
      row.address_line1,
      row.address_line2,
      row.city,
      row.state,
      row.postal_code,
    ]
      .filter(Boolean)
      .join(", "),
    type: titleCase(row.customer_type),
    status: titleCase(row.customer_status),
    jobs: Number(row.jobs || 0),
    spent: Number(row.spent || 0),
    joined: row.created_at,
    notes: row.notes || "",
    services: row.services || [],
  };
}

const customerSelect = `
  SELECT
    c.id,
    c.first_name,
    c.last_name,
    c.email,
    c.phone,
    c.address_line1,
    c.address_line2,
    c.city,
    c.state,
    c.postal_code,
    c.customer_type,
    c.customer_status,
    c.notes,
    c.created_at,
    (
      SELECT COUNT(*)::int
      FROM public.bookings b
      WHERE b.customer_id = c.id
        AND b.status = 'completed'
    ) AS jobs,
    (
      SELECT COALESCE(SUM(i.amount_paid), 0)
      FROM public.invoices i
      WHERE i.customer_id = c.id
        AND i.status NOT IN ('draft', 'void')
    ) AS spent,
    (
      SELECT COALESCE(
        JSON_AGG(service_names.name ORDER BY service_names.name),
        '[]'::json
      )
      FROM (
        SELECT DISTINCT s.name
        FROM public.bookings b
        JOIN public.booking_services bs ON bs.booking_id = b.id
        JOIN public.services s ON s.id = bs.service_id
        WHERE b.customer_id = c.id
          AND b.status = 'completed'
      ) AS service_names
    ) AS services
  FROM public.customers c
`;

export async function getCustomers() {
  const result = await pool.query(
    `${customerSelect} ORDER BY c.created_at DESC, c.first_name ASC`,
  );

  return result.rows.map(mapCustomer);
}

export async function getCustomer(id) {
  validateId(id);

  const result = await pool.query(`${customerSelect} WHERE c.id = $1`, [id]);

  if (!result.rowCount) {
    throw new CustomersError("Customer not found.", 404);
  }

  return mapCustomer(result.rows[0]);
}

export async function createCustomer(body) {
  const data = normalizeCustomerInput(body);

  const client = await pool.connect();
  let customerId;

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `INSERT INTO public.customers (
        first_name,
        last_name,
        email,
        phone,
        address_line1,
        customer_type,
        customer_status,
        notes
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id`,
      [
        data.first_name,
        data.last_name,
        data.email,
        data.phone,
        data.address_line1,
        data.customer_type,
        data.customer_status,
        data.notes,
      ],
    );

    customerId = result.rows[0].id;
    await createWorkspaceNotification(client, {
      title: "Customer added",
      message: "A new customer record was added to the workspace.",
      category: "Customers",
      type: "success",
    });

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  return getCustomer(customerId);
}

export async function updateCustomer(id, body) {
  validateId(id);

  const data = normalizeCustomerInput(body, true);
  const entries = Object.entries(data);

  if (!entries.length) {
    throw new CustomersError("Provide at least one field to update.");
  }

  const values = [id];
  const assignments = entries.map(([column, value], index) => {
    values.push(value);
    return `${column} = $${index + 2}`;
  });

  const result = await pool.query(
    `UPDATE public.customers
     SET ${assignments.join(", ")}, updated_at = NOW()
     WHERE id = $1
     RETURNING id`,
    values,
  );

  if (!result.rowCount) {
    throw new CustomersError("Customer not found.", 404);
  }

  return getCustomer(id);
}

export async function deactivateCustomer(id) {
  validateId(id);

  const result = await pool.query(
    `UPDATE public.customers
     SET customer_status = 'inactive', updated_at = NOW()
     WHERE id = $1
     RETURNING id`,
    [id],
  );

  if (!result.rowCount) {
    throw new CustomersError("Customer not found.", 404);
  }

  return { message: "Customer marked as inactive." };
}
