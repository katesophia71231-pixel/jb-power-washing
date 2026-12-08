import { randomUUID } from "node:crypto";
import { pool } from "../config/database.js";
import { createBookingNotification } from "./notifications.service.js";

export class BookingsError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "BookingsError";
    this.statusCode = statusCode;
  }
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BOOKING_STATUSES = [
  "pending",
  "confirmed",
  "in_progress",
  "completed",
  "cancelled",
];
const BUSINESS_TIME_ZONE = "America/New_York";
const statusTransitions = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["pending", "in_progress", "cancelled"],
  in_progress: ["confirmed", "completed", "cancelled"],
  completed: [],
  cancelled: ["pending", "confirmed"],
};

const bookingSelect = `
  SELECT
    b.id,
    b.booking_number,
    b.customer_id,
    b.assigned_staff_id,
    b.status,
    TO_CHAR(b.scheduled_start AT TIME ZONE '${BUSINESS_TIME_ZONE}', 'YYYY-MM-DD') AS scheduled_date,
    TO_CHAR(b.scheduled_start AT TIME ZONE '${BUSINESS_TIME_ZONE}', 'HH24:MI') AS start_time,
    TO_CHAR(b.scheduled_end AT TIME ZONE '${BUSINESS_TIME_ZONE}', 'HH24:MI') AS end_time,
    b.service_address,
    b.city,
    b.state,
    b.postal_code,
    b.notes,
    b.created_at,
    b.updated_at,
    c.first_name || ' ' || c.last_name AS customer_name,
    c.email AS customer_email,
    c.phone AS customer_phone,
    sm.display_name AS assigned_staff_name,
    sm.user_id AS assigned_staff_user_id,
    COALESCE(
      JSON_AGG(
        JSON_BUILD_OBJECT(
          'id', s.id,
          'name', s.name,
          'quantity', bs.quantity,
          'agreedPrice', bs.agreed_price,
          'basePrice', s.base_price,
          'estimatedDurationMinutes', s.estimated_duration_minutes
        ) ORDER BY s.name
      ) FILTER (WHERE s.id IS NOT NULL),
      '[]'::json
    ) AS services,
    COALESCE(SUM(bs.quantity * bs.agreed_price), 0)::numeric(12, 2) AS total_price
  FROM public.bookings b
  JOIN public.customers c ON c.id = b.customer_id
  LEFT JOIN public.staff_members sm ON sm.id = b.assigned_staff_id
  LEFT JOIN public.booking_services bs ON bs.booking_id = b.id
  LEFT JOIN public.services s ON s.id = bs.service_id
`;

function mapBooking(row) {
  const serviceItems = Array.isArray(row.services) ? row.services : [];
  const start = row.start_time ? row.start_time.split(":").map(Number) : null;
  const end = row.end_time ? row.end_time.split(":").map(Number) : null;
  const duration =
    start && end ? end[0] * 60 + end[1] - (start[0] * 60 + start[1]) : 0;
  const address = [
    row.service_address,
    row.city,
    row.state,
    row.postal_code,
  ]
    .filter(Boolean)
    .join(", ");

  return {
    id: row.id,
    bookingNumber: row.booking_number,
    customerId: row.customer_id,
    customer: row.customer_name,
    email: row.customer_email || "",
    phone: row.customer_phone || "",
    serviceItems,
    service: serviceItems.map((item) => item.name).join(", "),
    assignedStaffId: row.assigned_staff_id,
    assignedStaff: row.assigned_staff_name || "",
    assignedStaffUserId: row.assigned_staff_user_id,
    address,
    serviceAddress: row.service_address || "",
    city: row.city || "",
    state: row.state || "",
    postalCode: row.postal_code || "",
    date: row.scheduled_date,
    time: row.start_time,
    endTime: row.end_time,
    duration,
    price: Number(row.total_price || 0),
    status: row.status.replaceAll("_", " ").replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    ),
    statusValue: row.status,
    notes: row.notes || "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function validateUuid(value, label) {
  if (typeof value !== "string" || !UUID_PATTERN.test(value)) {
    throw new BookingsError(`${label} is invalid.`);
  }
}

function isValidDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function cleanText(value, label, maxLength, required = false) {
  if (typeof value !== "string") {
    if (value === null || value === undefined) {
      if (required) throw new BookingsError(`${label} is required.`);
      return "";
    }
    throw new BookingsError(`${label} must be text.`);
  }

  const trimmed = value.trim();
  if (required && !trimmed) throw new BookingsError(`${label} is required.`);
  if (trimmed.length > maxLength) {
    throw new BookingsError(`${label} must be ${maxLength} characters or fewer.`);
  }
  return trimmed;
}

function normalizeBookingInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new BookingsError("A valid booking request is required.");
  }

  const allowedFields = new Set([
    "customerId",
    "serviceItems",
    "scheduledDate",
    "startTime",
    "endTime",
    "assignedStaffId",
    "address",
    "city",
    "state",
    "postalCode",
    "notes",
    "status",
  ]);
  const unexpected = Object.keys(body).find((key) => !allowedFields.has(key));
  if (unexpected) {
    throw new BookingsError(`The field "${unexpected}" cannot be updated.`);
  }

  validateUuid(body.customerId, "Customer");

  if (
    !Array.isArray(body.serviceItems) ||
    body.serviceItems.length < 1 ||
    body.serviceItems.length > 20
  ) {
    throw new BookingsError("Select between 1 and 20 services.");
  }

  const serviceItems = body.serviceItems.map((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new BookingsError("Each selected service must be valid.");
    }
    if (
      Object.keys(item).some(
        (key) => !["serviceId", "quantity", "agreedPrice"].includes(key),
      )
    ) {
      throw new BookingsError("A service selection contains an unsupported field.");
    }
    validateUuid(item.serviceId, "Service");

    const quantity = Number(item.quantity);
    if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 100) {
      throw new BookingsError("Service quantities must be between 0 and 100.");
    }

    const agreedPrice =
      item.agreedPrice === undefined || item.agreedPrice === null
        ? null
        : Number(item.agreedPrice);
    if (
      (item.agreedPrice !== undefined &&
        item.agreedPrice !== null &&
        item.agreedPrice === "") ||
      (agreedPrice !== null &&
        (!Number.isFinite(agreedPrice) ||
          agreedPrice < 0 ||
          agreedPrice > 1000000))
    ) {
      throw new BookingsError("Enter a valid non-negative service price.");
    }

    return { serviceId: item.serviceId, quantity, agreedPrice };
  });
  if (new Set(serviceItems.map((item) => item.serviceId)).size !== serviceItems.length) {
    throw new BookingsError("A service can only be selected once per booking.");
  }

  const scheduledDate = cleanText(body.scheduledDate, "Scheduled date", 10, true);
  const startTime = cleanText(body.startTime, "Start time", 5, true);
  const endTime = cleanText(body.endTime, "End time", 5, true);
  if (!isValidDate(scheduledDate)) {
    throw new BookingsError("Enter a valid scheduled date.");
  }
  if (
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime) ||
    endTime <= startTime
  ) {
    throw new BookingsError("The scheduled end time must be later than the start time.");
  }

  let assignedStaffId = null;
  if (body.assignedStaffId !== null && body.assignedStaffId !== undefined && body.assignedStaffId !== "") {
    validateUuid(body.assignedStaffId, "Assigned staff member");
    assignedStaffId = body.assignedStaffId;
  }

  const status = body.status === undefined ? "pending" : body.status;
  if (!BOOKING_STATUSES.includes(status)) {
    throw new BookingsError("Select a valid booking status.");
  }

  return {
    customerId: body.customerId,
    serviceItems,
    scheduledDate,
    startTime,
    endTime,
    assignedStaffId,
    address: cleanText(body.address, "Service address", 300, true),
    city: cleanText(body.city, "City", 100),
    state: cleanText(body.state, "State", 100),
    postalCode: cleanText(body.postalCode, "Postal code", 20),
    notes: cleanText(body.notes, "Internal notes", 5000),
    status,
  };
}

function buildFilter(query, actor) {
  const conditions = [];
  const values = [];
  const add = (condition, value) => {
    values.push(value);
    conditions.push(condition.replace("?", `$${values.length}`));
  };

  if (
    actor?.roles?.includes("staff") &&
    !actor.roles.some((role) => ["owner", "admin", "manager"].includes(role))
  ) {
    add(
      "b.assigned_staff_id IN (SELECT id FROM public.staff_members WHERE user_id = ?)",
      actor.id,
    );
  }

  const search = typeof query.search === "string" ? query.search.trim() : "";
  if (search) {
    if (search.length > 200) throw new BookingsError("Search is too long.");
    values.push(`%${search}%`);
    const position = values.length;
    conditions.push(
      `(b.booking_number ILIKE $${position}
        OR (c.first_name || ' ' || c.last_name) ILIKE $${position}
        OR c.email ILIKE $${position}
        OR c.phone ILIKE $${position}
        OR b.service_address ILIKE $${position}
        OR EXISTS (
          SELECT 1 FROM public.booking_services search_bs
          JOIN public.services search_s ON search_s.id = search_bs.service_id
          WHERE search_bs.booking_id = b.id AND search_s.name ILIKE $${position}
        ))`,
    );
  }

  if (query.status && query.status !== "all") {
    if (!BOOKING_STATUSES.includes(query.status)) {
      throw new BookingsError("Select a valid booking status.");
    }
    add("b.status = ?", query.status);
  }

  for (const [field, column] of [
    ["date", "scheduled_start"],
    ["from", "scheduled_start"],
    ["to", "scheduled_start"],
  ]) {
    if (!query[field]) continue;
    if (!isValidDate(query[field])) {
      throw new BookingsError(`Enter a valid ${field} date.`);
    }
    if (field === "to") {
      add(
        `b.${column} AT TIME ZONE '${BUSINESS_TIME_ZONE}' < (?::date + INTERVAL '1 day')`,
        query[field],
      );
    } else {
      add(
        `b.${column} AT TIME ZONE '${BUSINESS_TIME_ZONE}' >= ?::date`,
        query[field],
      );
    }
  }

  if (query.staffId) {
    validateUuid(query.staffId, "Staff member");
    add("b.assigned_staff_id = ?", query.staffId);
  }

  return { where: conditions.length ? `WHERE ${conditions.join(" AND ")}` : "", values };
}

const sortColumns = {
  date: "b.scheduled_start",
  status: "b.status",
  booking: "b.booking_number",
  customer: "c.last_name, c.first_name",
  created: "b.created_at",
};

export async function listBookings(query = {}, actor = null) {
  const { where, values } = buildFilter(query, actor);
  const sortBy = query.sortBy || "date";
  if (!Object.hasOwn(sortColumns, sortBy)) {
    throw new BookingsError("Select a valid booking sort order.");
  }
  const direction = query.sortOrder === "asc" ? "ASC" : "DESC";
  const page = Number(query.page || 1);
  const pageSize = Number(query.pageSize || 100);
  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(pageSize) ||
    pageSize < 1 ||
    pageSize > 500
  ) {
    throw new BookingsError("Invalid booking page or page size.");
  }

  const countResult = await pool.query(
    `SELECT COUNT(DISTINCT b.id)::int AS total
     FROM public.bookings b
     JOIN public.customers c ON c.id = b.customer_id
     ${where}`,
    values,
  );
  const total = countResult.rows[0].total;
  const rowsResult = await pool.query(
    `${bookingSelect}
     ${where}
     GROUP BY b.id, c.id, sm.id
     ORDER BY ${sortColumns[sortBy]} ${direction}, b.id ${direction}
     LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
    [...values, pageSize, (page - 1) * pageSize],
  );

  return {
    bookings: rowsResult.rows.map(mapBooking),
    pagination: { page, pageSize, total, pageCount: Math.ceil(total / pageSize) },
  };
}

async function getBookingRow(id, actor, client = pool) {
  validateUuid(id, "Booking");
  const scopedStaff =
    actor?.roles?.includes("staff") &&
    !actor.roles.some((role) => ["owner", "admin", "manager"].includes(role));
  const staffCondition = scopedStaff
    ? `AND EXISTS (
         SELECT 1 FROM public.staff_members actor_staff
         WHERE actor_staff.id = b.assigned_staff_id AND actor_staff.user_id = $2
       )`
    : "";
  const values = scopedStaff ? [id, actor.id] : [id];
  const result = await client.query(
    `${bookingSelect}
     WHERE b.id = $1 ${staffCondition}
     GROUP BY b.id, c.id, sm.id`,
    values,
  );
  if (!result.rows[0]) throw new BookingsError("Booking not found.", 404);
  return result.rows[0];
}

export async function getBooking(id, actor = null) {
  return mapBooking(await getBookingRow(id, actor));
}

export async function getBookingOptions() {
  const [customers, staff] = await Promise.all([
    pool.query(
      `SELECT id, first_name || ' ' || last_name AS name, email, phone,
              address_line1, address_line2, city, state, postal_code
       FROM public.customers
       WHERE customer_status <> 'inactive'
       ORDER BY first_name, last_name`,
    ),
    pool.query(
      `SELECT id, display_name AS name, job_title, user_id
       FROM public.staff_members
       WHERE employment_status = 'active'
       ORDER BY display_name`,
    ),
  ]);

  return {
    customers: customers.rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email || "",
      phone: row.phone || "",
      address: [
        row.address_line1,
        row.address_line2,
        row.city,
        row.state,
        row.postal_code,
      ].filter(Boolean).join(", "),
      city: row.city || "",
      state: row.state || "",
      postalCode: row.postal_code || "",
    })),
    staff: staff.rows,
  };
}

async function validateReferences(client, data) {
  const customer = await client.query(
    `SELECT id FROM public.customers
     WHERE id = $1 AND customer_status <> 'inactive' FOR SHARE`,
    [data.customerId],
  );
  if (!customer.rowCount) throw new BookingsError("Select an active customer.", 422);

  const serviceIds = data.serviceItems.map((item) => item.serviceId);
  const services = await client.query(
    `SELECT id, base_price
     FROM public.services
     WHERE id = ANY($1::uuid[]) AND is_active
     FOR SHARE`,
    [serviceIds],
  );
  if (services.rowCount !== serviceIds.length) {
    throw new BookingsError("One or more selected services are unavailable.", 422);
  }
  const prices = new Map(services.rows.map((row) => [row.id, Number(row.base_price)]));
  for (const item of data.serviceItems) {
    if (item.agreedPrice === null) item.agreedPrice = prices.get(item.serviceId);
  }

  if (data.assignedStaffId) {
    const staff = await client.query(
      `SELECT id FROM public.staff_members
       WHERE id = $1 AND employment_status = 'active' FOR SHARE`,
      [data.assignedStaffId],
    );
    if (!staff.rowCount) {
      throw new BookingsError("Select an active staff member.", 422);
    }
  }
}

async function writeServiceItems(client, bookingId, items) {
  await client.query("DELETE FROM public.booking_services WHERE booking_id = $1", [
    bookingId,
  ]);
  for (const item of items) {
    await client.query(
      `INSERT INTO public.booking_services
         (booking_id, service_id, quantity, agreed_price)
       VALUES ($1, $2, $3, $4)`,
      [bookingId, item.serviceId, item.quantity, item.agreedPrice],
    );
  }
}

function validateTransition(current, next) {
  if (current !== next && !statusTransitions[current]?.includes(next)) {
    throw new BookingsError(
      `A booking cannot move from ${current.replaceAll("_", " ")} to ${next.replaceAll("_", " ")}.`,
      409,
    );
  }
}

export async function createBooking(body, actor) {
  const data = normalizeBookingInput(body);
  const id = randomUUID();
  const bookingNumber = `BK-${data.scheduledDate.slice(0, 4)}-${id.slice(0, 8).toUpperCase()}`;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await validateReferences(client, data);
    const result = await client.query(
      `INSERT INTO public.bookings (
         id, booking_number, customer_id, assigned_staff_id, status,
         scheduled_start, scheduled_end, service_address, city, state,
         postal_code, notes, created_by
       )
       VALUES (
         $1, $2, $3, $4, $5,
         ($6::date + $7::time) AT TIME ZONE '${BUSINESS_TIME_ZONE}',
         ($6::date + $8::time) AT TIME ZONE '${BUSINESS_TIME_ZONE}',
         $9, $10, $11, $12, $13, $14
       )
       RETURNING id`,
      [
        id,
        bookingNumber,
        data.customerId,
        data.assignedStaffId,
        data.status,
        data.scheduledDate,
        data.startTime,
        data.endTime,
        data.address,
        data.city || null,
        data.state || null,
        data.postalCode || null,
        data.notes || null,
        actor.id,
      ],
    );
    await writeServiceItems(client, result.rows[0].id, data.serviceItems);
    await createBookingNotification(client, {
      title: data.assignedStaffId ? "New booking assigned" : "New booking created",
      message: data.assignedStaffId
        ? `Booking ${bookingNumber} was scheduled for ${data.scheduledDate} and assigned to you.`
        : `Booking ${bookingNumber} was scheduled for ${data.scheduledDate}.`,
      assignedStaffId: data.assignedStaffId,
      type: "info",
    });
    await client.query("COMMIT");
    return getBooking(id);
  } catch (error) {
    await client.query("ROLLBACK");
    if (error.code === "23503") {
      throw new BookingsError("A selected customer, service, or staff member is unavailable.", 422);
    }
    throw error;
  } finally {
    client.release();
  }
}

export async function updateBooking(id, body, actor) {
  validateUuid(id, "Booking");
  const data = normalizeBookingInput(body);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const currentRow = await getBookingRow(id, null, client);
    const current = mapBooking(currentRow);
    validateTransition(current.statusValue, data.status);
    await validateReferences(client, data);

    const assignmentChanged = current.assignedStaffId !== data.assignedStaffId;
    const scheduleChanged =
      current.date !== data.scheduledDate ||
      current.time !== data.startTime ||
      current.endTime !== data.endTime;
    await client.query(
      `UPDATE public.bookings
       SET customer_id = $2,
           assigned_staff_id = $3,
           status = $4,
           scheduled_start = ($5::date + $6::time) AT TIME ZONE '${BUSINESS_TIME_ZONE}',
           scheduled_end = ($5::date + $7::time) AT TIME ZONE '${BUSINESS_TIME_ZONE}',
           service_address = $8,
           city = $9,
           state = $10,
           postal_code = $11,
           notes = $12,
           updated_at = NOW()
       WHERE id = $1`,
      [
        id,
        data.customerId,
        data.assignedStaffId,
        data.status,
        data.scheduledDate,
        data.startTime,
        data.endTime,
        data.address,
        data.city || null,
        data.state || null,
        data.postalCode || null,
        data.notes || null,
      ],
    );
    await writeServiceItems(client, id, data.serviceItems);

    if (assignmentChanged) {
      await createBookingNotification(client, {
        title: "Booking assignment updated",
        message: `Booking ${current.bookingNumber} has an updated staff assignment.`,
        assignedStaffId: data.assignedStaffId,
        previousStaffId: current.assignedStaffId,
        type: "info",
      });
    }
    if (scheduleChanged) {
      await createBookingNotification(client, {
        title: "Booking rescheduled",
        message: `Booking ${current.bookingNumber} was rescheduled to ${data.scheduledDate} at ${data.startTime}.`,
        assignedStaffId: data.assignedStaffId,
        previousStaffId: current.assignedStaffId,
        type: "info",
      });
    }
    if (current.statusValue !== data.status) {
      const readable = data.status.replaceAll("_", " ");
      await createBookingNotification(client, {
        title: `Booking ${readable}`,
        message: `Booking ${current.bookingNumber} is now ${readable}.`,
        assignedStaffId: data.assignedStaffId,
        previousStaffId: assignmentChanged ? current.assignedStaffId : null,
        type: data.status === "cancelled" ? "warning" : "success",
      });
    }

    await client.query("COMMIT");
    return getBooking(id);
  } catch (error) {
    await client.query("ROLLBACK");
    if (error.code === "23503") {
      throw new BookingsError("A selected customer, service, or staff member is unavailable.", 422);
    }
    throw error;
  } finally {
    client.release();
  }
}

export async function updateBookingStatus(id, nextStatus, actor) {
  validateUuid(id, "Booking");
  if (!BOOKING_STATUSES.includes(nextStatus)) {
    throw new BookingsError("Select a valid booking status.");
  }
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const currentRow = await getBookingRow(id, null, client);
    const current = mapBooking(currentRow);
    validateTransition(current.statusValue, nextStatus);
    await client.query(
      `UPDATE public.bookings SET status = $2, updated_at = NOW() WHERE id = $1`,
      [id, nextStatus],
    );
    if (current.statusValue !== nextStatus) {
      const readable = nextStatus.replaceAll("_", " ");
      await createBookingNotification(client, {
        title: `Booking ${readable}`,
        message: `Booking ${current.bookingNumber} is now ${readable}.`,
        assignedStaffId: current.assignedStaffId,
        type: nextStatus === "cancelled" ? "warning" : "success",
      });
    }
    await client.query("COMMIT");
    return getBooking(id, actor);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
