import { pool } from "../config/database.js";

export class CustomerPortalError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = "CustomerPortalError";
    this.status = status;
  }
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PROFILE_FIELDS = {
  firstName: { column: "first_name", label: "First name", max: 100, required: true },
  lastName: { column: "last_name", label: "Last name", max: 100, required: true },
  phone: { column: "phone", label: "Phone", max: 30 },
  companyName: { column: "company_name", label: "Company name", max: 200 },
  addressLine1: { column: "address_line1", label: "Address line 1", max: 200 },
  addressLine2: { column: "address_line2", label: "Address line 2", max: 200 },
  city: { column: "city", label: "City", max: 100 },
  state: { column: "state", label: "State", max: 100 },
  postalCode: { column: "postal_code", label: "Postal code", max: 20 },
};

async function getCustomer(userId) {
  const result = await pool.query(
    `SELECT
       id,
       user_id,
       first_name,
       last_name,
       email,
       phone,
       company_name,
       address_line1,
       address_line2,
       city,
       state,
       postal_code,
       created_at
     FROM customers
     WHERE user_id = $1
     LIMIT 1`,
    [userId],
  );

  if (!result.rows[0]) {
    throw new CustomerPortalError(
      "Your customer profile could not be found. Please contact the business.",
      404,
    );
  }

  return result.rows[0];
}

function formatCustomer(customer) {
  return {
    id: customer.id,
    firstName: customer.first_name,
    lastName: customer.last_name,
    fullName: [customer.first_name, customer.last_name]
      .filter(Boolean)
      .join(" "),
    email: customer.email,
    phone: customer.phone,
    companyName: customer.company_name,
    addressLine1: customer.address_line1,
    addressLine2: customer.address_line2,
    city: customer.city,
    state: customer.state,
    postalCode: customer.postal_code,
  };
}

export async function getCustomerPortalProfile(userId) {
  const customer = await getCustomer(userId);
  return formatCustomer(customer);
}

export async function updateCustomerPortalProfile(userId, details) {
  if (!details || typeof details !== "object" || Array.isArray(details)) {
    throw new CustomerPortalError("Profile details must be an object.", 400);
  }

  const values = [];
  const assignments = [];

  for (const field of Object.keys(details)) {
    const definition = PROFILE_FIELDS[field];

    if (!definition) {
      throw new CustomerPortalError(
        `The field "${field}" cannot be updated.`,
        400,
      );
    }

    const value = details[field];

    if (typeof value !== "string") {
      throw new CustomerPortalError(
        `${definition.label} must be text.`,
        400,
      );
    }

    const trimmed = value.trim();

    if (definition.required && !trimmed) {
      throw new CustomerPortalError(
        `${definition.label} is required.`,
        400,
      );
    }

    if (trimmed.length > definition.max) {
      throw new CustomerPortalError(
        `${definition.label} must be ${definition.max} characters or fewer.`,
        400,
      );
    }

    values.push(trimmed || null);
    assignments.push(`${definition.column} = $${values.length}`);
  }

  if (assignments.length === 0) {
    throw new CustomerPortalError("No profile changes were provided.", 400);
  }

  const customer = await getCustomer(userId);

  values.push(customer.id);
  const customerIdPosition = values.length;

  values.push(userId);
  const userIdPosition = values.length;

  const result = await pool.query(
    `UPDATE customers
     SET ${assignments.join(", ")}
     WHERE id = $${customerIdPosition}
       AND user_id = $${userIdPosition}
     RETURNING
       id,
       first_name,
       last_name,
       email,
       phone,
       company_name,
       address_line1,
       address_line2,
       city,
       state,
       postal_code`,
    values,
  );

  if (!result.rows[0]) {
    throw new CustomerPortalError("Customer profile not found.", 404);
  }

  return formatCustomer(result.rows[0]);
}

export async function getCustomerPortalOverview(userId) {
  const customer = await getCustomer(userId);
  const customerId = customer.id;

  const [summaryResult, bookingResult, activityResult] = await Promise.all([
    pool.query(
      `SELECT
         (SELECT COUNT(*)::int
          FROM bookings
          WHERE customer_id = $1) AS total_bookings,

         (SELECT COUNT(*)::int
          FROM quotes
          WHERE customer_id = $1
            AND status = 'sent') AS open_quotes,

         (SELECT COALESCE(
            SUM(GREATEST(total - amount_paid, 0)),
            0
          )
          FROM invoices
          WHERE customer_id = $1
            AND status NOT IN ('draft', 'void')) AS outstanding_balance,

         (SELECT COUNT(*)::int
          FROM bookings
          WHERE customer_id = $1
            AND status = 'completed') AS completed_services`,
      [customerId],
    ),

    pool.query(
      `SELECT
         b.id,
         b.booking_number,
         b.status,
         b.scheduled_start,
         b.scheduled_end,
         b.service_address,
         b.city,
         b.state,
         b.postal_code,
         COALESCE(
           (
             SELECT json_agg(
               json_build_object(
                 'name', s.name,
                 'quantity', bs.quantity,
                 'price', bs.agreed_price
               )
               ORDER BY s.name
             )
             FROM booking_services bs
             JOIN services s ON s.id = bs.service_id
             WHERE bs.booking_id = b.id
           ),
           '[]'::json
         ) AS services
       FROM bookings b
       WHERE b.customer_id = $1
         AND b.status NOT IN ('completed', 'cancelled')
         AND b.scheduled_start >= NOW()
       ORDER BY b.scheduled_start ASC
       LIMIT 1`,
      [customerId],
    ),

    pool.query(
      `SELECT *
       FROM (
         SELECT
           'quote' AS type,
           quote_number AS reference,
           status,
           created_at AS activity_date
         FROM quotes
         WHERE customer_id = $1
           AND status <> 'draft'

         UNION ALL

         SELECT
           'booking' AS type,
           booking_number AS reference,
           status,
           created_at AS activity_date
         FROM bookings
         WHERE customer_id = $1

         UNION ALL

         SELECT
           'invoice' AS type,
           invoice_number AS reference,
           status,
           created_at AS activity_date
         FROM invoices
         WHERE customer_id = $1
           AND status <> 'draft'
       ) activity
       ORDER BY activity_date DESC
       LIMIT 5`,
      [customerId],
    ),
  ]);

  return {
    customer: formatCustomer(customer),
    summary: summaryResult.rows[0],
    nextBooking: bookingResult.rows[0] || null,
    recentActivity: activityResult.rows,
  };
}

export async function getCustomerQuotes(userId) {
  const customer = await getCustomer(userId);

  const result = await pool.query(
    `SELECT
       q.id,
       q.quote_number,
       q.status,
       q.subtotal,
       q.tax_amount,
       q.total,
       q.valid_until,
       q.notes,
       q.created_at,
       q.updated_at,
       COALESCE(
         (
           SELECT json_agg(
             json_build_object(
               'id', qi.id,
               'description', qi.description,
               'quantity', qi.quantity,
               'unitPrice', qi.unit_price,
               'lineTotal', qi.line_total,
               'serviceName', s.name
             )
             ORDER BY qi.created_at
           )
           FROM quote_items qi
           LEFT JOIN services s ON s.id = qi.service_id
           WHERE qi.quote_id = q.id
         ),
         '[]'::json
       ) AS items
     FROM quotes q
     WHERE q.customer_id = $1
       AND q.status <> 'draft'
     ORDER BY q.created_at DESC`,
    [customer.id],
  );

  return result.rows;
}

export async function getCustomerBookings(userId) {
  const customer = await getCustomer(userId);

  const result = await pool.query(
    `SELECT
       b.id,
       b.booking_number,
       b.quote_id,
       b.status,
       b.scheduled_start,
       b.scheduled_end,
       b.service_address,
       b.city,
       b.state,
       b.postal_code,
       b.notes,
       b.created_at,
       b.updated_at,
       COALESCE(
         (
           SELECT json_agg(
             json_build_object(
               'id', s.id,
               'name', s.name,
               'description', s.description,
               'quantity', bs.quantity,
               'price', bs.agreed_price,
               'lineTotal', bs.quantity * bs.agreed_price
             )
             ORDER BY s.name
           )
           FROM booking_services bs
           JOIN services s ON s.id = bs.service_id
           WHERE bs.booking_id = b.id
         ),
         '[]'::json
       ) AS services
     FROM bookings b
     WHERE b.customer_id = $1
     ORDER BY
       b.scheduled_start DESC NULLS LAST,
       b.created_at DESC`,
    [customer.id],
  );

  return result.rows;
}

export async function getCustomerBooking(userId, bookingId) {
  if (typeof bookingId !== "string" || !UUID_PATTERN.test(bookingId)) {
    throw new CustomerPortalError("Booking not found.", 404);
  }

  const customer = await getCustomer(userId);

  const result = await pool.query(
    `SELECT
       b.id,
       b.booking_number,
       b.quote_id,
       b.status,
       b.scheduled_start,
       b.scheduled_end,
       b.service_address,
       b.city,
       b.state,
       b.postal_code,
       b.notes,
       b.created_at,
       b.updated_at,
       COALESCE(
         (
           SELECT json_agg(
             json_build_object(
               'id', s.id,
               'name', s.name,
               'description', s.description,
               'quantity', bs.quantity,
               'price', bs.agreed_price,
               'lineTotal', bs.quantity * bs.agreed_price
             )
             ORDER BY s.name
           )
           FROM booking_services bs
           JOIN services s ON s.id = bs.service_id
           WHERE bs.booking_id = b.id
         ),
         '[]'::json
       ) AS services
     FROM bookings b
     WHERE b.id = $1
       AND b.customer_id = $2
     LIMIT 1`,
    [bookingId, customer.id],
  );

  if (!result.rows[0]) {
    throw new CustomerPortalError("Booking not found.", 404);
  }

  return result.rows[0];
}

export async function getCustomerInvoices(userId) {
  const customer = await getCustomer(userId);

  const [invoiceResult, summaryResult] = await Promise.all([
    pool.query(
      `SELECT
         i.id,
         i.invoice_number,
         i.booking_id,
         i.quote_id,
         i.status,
         i.subtotal,
         i.tax_amount,
         i.total,
         i.amount_paid,
         GREATEST(i.total - i.amount_paid, 0) AS balance,
         i.issue_date,
         i.due_date,
         i.notes,
         i.created_at,
         COALESCE(
           (
             SELECT json_agg(
               json_build_object(
                 'id', ii.id,
                 'description', ii.description,
                 'quantity', ii.quantity,
                 'unitPrice', ii.unit_price,
                 'lineTotal', ii.line_total
               )
               ORDER BY ii.created_at
             )
             FROM invoice_items ii
             WHERE ii.invoice_id = i.id
           ),
           '[]'::json
         ) AS items
       FROM invoices i
       WHERE i.customer_id = $1
         AND i.status <> 'draft'
       ORDER BY i.issue_date DESC, i.created_at DESC`,
      [customer.id],
    ),

    pool.query(
      `SELECT
         COALESCE(SUM(total), 0) AS total_invoiced,
         COALESCE(SUM(amount_paid), 0) AS total_paid,
         COALESCE(
           SUM(GREATEST(total - amount_paid, 0)),
           0
         ) AS outstanding_balance
       FROM invoices
       WHERE customer_id = $1
         AND status NOT IN ('draft', 'void')`,
      [customer.id],
    ),
  ]);

  return {
    invoices: invoiceResult.rows,
    summary: summaryResult.rows[0],
  };
}

export async function getCustomerHistory(userId) {
  const customer = await getCustomer(userId);

  const result = await pool.query(
    `SELECT
       b.id,
       b.booking_number,
       b.status,
       b.scheduled_start,
       b.scheduled_end,
       b.service_address,
       b.city,
       b.state,
       b.postal_code,
       COALESCE(
         (
           SELECT json_agg(
             json_build_object(
               'name', s.name,
               'quantity', bs.quantity,
               'price', bs.agreed_price
             )
             ORDER BY s.name
           )
           FROM booking_services bs
           JOIN services s ON s.id = bs.service_id
           WHERE bs.booking_id = b.id
         ),
         '[]'::json
       ) AS services
     FROM bookings b
     WHERE b.customer_id = $1
       AND b.status = 'completed'
     ORDER BY b.scheduled_start DESC NULLS LAST`,
    [customer.id],
  );

  return result.rows;
}
