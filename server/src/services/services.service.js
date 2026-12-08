import { pool } from "../config/database.js";

export class ServicesError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "ServicesError";
    this.statusCode = statusCode;
  }
}

function normalizeService(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ServicesError("A valid service is required.");
  }
  const allowed = new Set(["name", "description", "basePrice", "duration"]);
  const unexpected = Object.keys(body).find((field) => !allowed.has(field));
  if (unexpected) throw new ServicesError(`The field "${unexpected}" cannot be set.`);

  if (typeof body.name !== "string" || !body.name.trim()) {
    throw new ServicesError("Service name is required.");
  }
  const name = body.name.trim();
  if (name.length > 150) {
    throw new ServicesError("Service name must be 150 characters or fewer.");
  }

  const description =
    body.description === undefined ? "" : body.description;
  if (typeof description !== "string" || description.trim().length > 2000) {
    throw new ServicesError("Service description must be 2,000 characters or fewer.");
  }

  if (
    body.basePrice === undefined ||
    body.basePrice === null ||
    body.basePrice === ""
  ) {
    throw new ServicesError("Service base price is required.");
  }
  const basePrice = Number(body.basePrice);
  if (!Number.isFinite(basePrice) || basePrice < 0 || basePrice > 1000000) {
    throw new ServicesError("Enter a valid non-negative service price.");
  }

  if (body.duration === undefined || body.duration === null || body.duration === "") {
    throw new ServicesError("Estimated duration is required.");
  }
  const duration = Number(body.duration);
  if (!Number.isInteger(duration) || duration < 1 || duration > 1440) {
    throw new ServicesError("Estimated duration must be between 1 and 1,440 minutes.");
  }

  return { name, description: description.trim(), basePrice, duration };
}

function mapService(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description || "",
    basePrice: Number(row.base_price),
    estimatedDurationMinutes: row.estimated_duration_minutes,
  };
}

export async function listActiveServices() {
  const result = await pool.query(
    `SELECT id, name, description, base_price, estimated_duration_minutes
     FROM public.services
     WHERE is_active
     ORDER BY name`,
  );
  return result.rows.map(mapService);
}

export async function createService(body) {
  const data = normalizeService(body);
  const result = await pool.query(
    `INSERT INTO public.services
       (name, description, base_price, estimated_duration_minutes)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, description, base_price, estimated_duration_minutes`,
    [data.name, data.description || null, data.basePrice, data.duration],
  );
  return mapService(result.rows[0]);
}
