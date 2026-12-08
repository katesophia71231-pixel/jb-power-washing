import { pool } from "../config/database.js";
import { createWorkspaceNotification } from "./notifications.service.js";

export class StaffError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "StaffError";
    this.statusCode = statusCode;
  }
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const availabilityValues = {
  "Full-time": "full_time",
  "Part-time": "part_time",
  Contract: "contract",
  "On-call": "on_call",
};

function validateId(id) {
  if (!UUID_PATTERN.test(id)) {
    throw new StaffError("Staff member not found.", 404);
  }
}

function cleanString(value, field, maxLength, required = false) {
  if (typeof value !== "string") {
    if (required) throw new StaffError(`${field} is required.`);
    if (value === null || value === undefined) return null;
    throw new StaffError(`${field} must be text.`);
  }

  const cleaned = value.trim();

  if (required && !cleaned) {
    throw new StaffError(`${field} is required.`);
  }

  if (cleaned.length > maxLength) {
    throw new StaffError(`${field} must be ${maxLength} characters or fewer.`);
  }

  return cleaned || null;
}

function normalizeStaffInput(body, partial = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new StaffError("A valid request body is required.");
  }

  const allowed = [
    "name",
    "role",
    "email",
    "phone",
    "status",
    "rate",
    "availability",
  ];

  for (const key of Object.keys(body)) {
    if (!allowed.includes(key)) {
      throw new StaffError(`Unknown field: ${key}.`);
    }
  }

  const result = {};

  if (!partial || "name" in body) {
    result.display_name = cleanString(body.name, "Name", 120, true);
  }

  if (!partial || "role" in body) {
    result.job_title = cleanString(body.role, "Job title", 120, true);
  }

  if (!partial || "email" in body) {
    const email = cleanString(body.email, "Email", 254, true);

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new StaffError("Enter a valid email address.");
    }

    result.email = email?.toLowerCase();
  }

  if (!partial || "phone" in body) {
    result.phone = cleanString(body.phone, "Phone", 30, true);
  }

  if (!partial || "status" in body) {
    const status = cleanString(body.status, "Status", 20, true).toLowerCase();

    if (!["active", "inactive"].includes(status)) {
      throw new StaffError("Status must be Active or Inactive.");
    }

    result.employment_status = status;
  }

  if (!partial || "rate" in body) {
    const rate = body.rate;

    if (rate === "" || rate === null || rate === undefined) {
      result.hourly_rate = 0;
    } else {
      const parsed = Number(rate);

      if (!Number.isFinite(parsed) || parsed < 0) {
        throw new StaffError(
          "Hourly rate must be a valid non-negative number.",
        );
      }

      result.hourly_rate = parsed;
    }
  }

  if (!partial || "availability" in body) {
    const availability = cleanString(
      body.availability,
      "Availability",
      30,
      true,
    );

    const normalized =
      availabilityValues[availability] ||
      availability?.toLowerCase().replaceAll("-", "_");

    if (
      !["full_time", "part_time", "contract", "on_call"].includes(normalized)
    ) {
      throw new StaffError("Select a valid availability option.");
    }

    result.availability = normalized;
  }

  return result;
}

function mapStaff(row) {
  const availabilityLabels = {
    full_time: "Full-time",
    part_time: "Part-time",
    contract: "Contract",
    on_call: "On-call",
  };

  return {
    id: row.id,
    staffCode: `STF-${row.id.slice(0, 6).toUpperCase()}`,
    name: row.display_name,
    role: row.job_title || "",
    email: row.email || "",
    phone: row.phone || "",
    status: row.employment_status === "active" ? "Active" : "Inactive",
    rate: Number(row.hourly_rate || 0),
    availability: availabilityLabels[row.availability] || "Full-time",
    hireDate: row.hire_date,
    createdAt: row.created_at,
  };
}

const staffSelect = `
  SELECT
    id,
    display_name,
    job_title,
    email,
    phone,
    employment_status,
    hourly_rate,
    availability,
    hire_date,
    created_at
  FROM public.staff_members
`;

export async function getStaffMembers() {
  const result = await pool.query(
    `${staffSelect} ORDER BY created_at DESC, display_name ASC`,
  );

  return result.rows.map(mapStaff);
}

export async function getStaffMember(id) {
  validateId(id);

  const result = await pool.query(`${staffSelect} WHERE id = $1`, [id]);

  if (!result.rowCount) {
    throw new StaffError("Staff member not found.", 404);
  }

  return mapStaff(result.rows[0]);
}

export async function createStaffMember(body) {
  const data = normalizeStaffInput(body);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `INSERT INTO public.staff_members (
        display_name,
        job_title,
        email,
        phone,
        employment_status,
        hourly_rate,
        availability,
        hire_date
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_DATE)
      RETURNING
        id,
        display_name,
        job_title,
        email,
        phone,
        employment_status,
        hourly_rate,
        availability,
        hire_date,
        created_at`,
      [
        data.display_name,
        data.job_title,
        data.email,
        data.phone,
        data.employment_status,
        data.hourly_rate,
        data.availability,
      ],
    );

    await createWorkspaceNotification(client, {
      title: "Staff member added",
      message: "A new staff member was added to the workspace.",
      category: "Staff",
      type: "success",
    });

    await client.query("COMMIT");
    return mapStaff(result.rows[0]);
  } catch (error) {
    await client.query("ROLLBACK");

    if (error.code === "23505") {
      throw new StaffError(
        "A staff member with that email already exists.",
        409,
      );
    }

    throw error;
  } finally {
    client.release();
  }
}

export async function updateStaffMember(id, body) {
  validateId(id);

  const data = normalizeStaffInput(body, true);
  const entries = Object.entries(data);

  if (!entries.length) {
    throw new StaffError("Provide at least one field to update.");
  }

  const values = [id];
  const assignments = entries.map(([column, value], index) => {
    values.push(value);
    return `${column} = $${index + 2}`;
  });

  try {
    const result = await pool.query(
      `UPDATE public.staff_members
       SET ${assignments.join(", ")}
       WHERE id = $1
       RETURNING
         id,
         display_name,
         job_title,
         email,
         phone,
         employment_status,
         hourly_rate,
         availability,
         hire_date,
         created_at`,
      values,
    );

    if (!result.rowCount) {
      throw new StaffError("Staff member not found.", 404);
    }

    return mapStaff(result.rows[0]);
  } catch (error) {
    if (error.code === "23505") {
      throw new StaffError(
        "A staff member with that email already exists.",
        409,
      );
    }

    throw error;
  }
}

export async function deactivateStaffMember(id) {
  validateId(id);

  const result = await pool.query(
    `UPDATE public.staff_members
     SET employment_status = 'inactive'
     WHERE id = $1
     RETURNING id`,
    [id],
  );

  if (!result.rowCount) {
    throw new StaffError("Staff member not found.", 404);
  }

  return { message: "Staff member deactivated." };
}
