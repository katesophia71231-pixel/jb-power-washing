import argon2 from "argon2";
import { pool } from "../config/database.js";

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MINUTES = 15;

const ARGON2_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
};

export class AuthError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "AuthError";
    this.statusCode = statusCode;
  }
}

function normalizeEmail(email) {
  return String(email).trim().toLowerCase();
}

function validateRegistration({ email, password, firstName, lastName }) {
  if (
    typeof email !== "string" ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    throw new AuthError("Please provide a valid email address.");
  }

  if (
    typeof password !== "string" ||
    password.length < 12 ||
    password.length > 128
  ) {
    throw new AuthError("Password must be between 12 and 128 characters.");
  }

  if (
    typeof firstName !== "string" ||
    firstName.trim().length < 1 ||
    firstName.trim().length > 100
  ) {
    throw new AuthError("Please provide a valid first name.");
  }

  if (
    typeof lastName !== "string" ||
    lastName.trim().length < 1 ||
    lastName.trim().length > 100
  ) {
    throw new AuthError("Please provide a valid last name.");
  }
}

async function writeAuditLog(
  client,
  {
    actorUserId = null,
    action,
    targetType = "authentication",
    targetId = null,
    metadata = {},
    ipAddress = null,
    userAgent = null,
  },
) {
  await client.query(
    `INSERT INTO audit_logs (
      actor_user_id,
      action,
      target_type,
      target_id,
      metadata,
      ip_address,
      user_agent
    )
    VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7)`,
    [
      actorUserId,
      action,
      targetType,
      targetId,
      JSON.stringify(metadata),
      ipAddress,
      userAgent,
    ],
  );
}

function getRequestMetadata(request = {}) {
  return {
    ipAddress: request.ip || null,
    userAgent: request.get?.("user-agent") || null,
  };
}

export async function registerUser(
  { email, password, firstName, lastName, phone },
  request = {},
) {
  validateRegistration({ email, password, firstName, lastName });

  if (
    phone !== undefined &&
    phone !== null &&
    (typeof phone !== "string" || phone.trim().length > 30)
  ) {
    throw new AuthError("Please provide a valid phone number.");
  }

  const normalizedEmail = normalizeEmail(email);
  const passwordHash = await argon2.hash(password, ARGON2_OPTIONS);
  const metadata = getRequestMetadata(request);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const userResult = await client.query(
      `INSERT INTO users (
        email,
        password_hash,
        first_name,
        last_name,
        phone,
        password_changed_at
      )
      VALUES ($1, $2, $3, $4, $5, NOW())
      RETURNING
        id,
        email,
        first_name,
        last_name,
        phone,
        created_at`,
      [
        normalizedEmail,
        passwordHash,
        firstName.trim(),
        lastName.trim(),
        phone?.trim() || null,
      ],
    );

    const user = userResult.rows[0];

    await client.query(
      `INSERT INTO customers (
    user_id,
    first_name,
    last_name,
    email,
    phone
  )
  VALUES ($1, $2, $3, $4, $5)`,
      [user.id, user.first_name, user.last_name, user.email, user.phone],
    );

    const roleResult = await client.query(
      `SELECT id
       FROM roles
       WHERE name = 'customer'
       LIMIT 1`,
    );

    if (!roleResult.rows.length) {
      throw new Error("The customer role has not been configured.");
    }

    await client.query(
      `INSERT INTO user_roles (user_id, role_id)
       VALUES ($1, $2)`,
      [user.id, roleResult.rows[0].id],
    );

    await writeAuditLog(client, {
      actorUserId: user.id,
      action: "user_registered",
      targetType: "user",
      targetId: user.id,
      metadata: { assignedRole: "customer" },
      ...metadata,
    });

    await client.query("COMMIT");

    return {
      ...user,
      roles: ["customer"],
    };
  } catch (error) {
    await client.query("ROLLBACK");

    if (error.code === "23505") {
      throw new AuthError(
        "Unable to create an account with those details.",
        409,
      );
    }

    throw error;
  } finally {
    client.release();
  }
}

export async function authenticateUser({ email, password }, request = {}) {
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    email.length > 254 ||
    password.length > 128
  ) {
    throw new AuthError("Invalid email or password.", 401);
  }

  const normalizedEmail = normalizeEmail(email);
  const metadata = getRequestMetadata(request);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const userResult = await client.query(
      `SELECT
        id,
        email,
        password_hash,
        first_name,
        last_name,
        phone,
        is_active,
        failed_login_attempts,
        locked_until,
        session_version
      FROM users
      WHERE lower(email) = $1
      FOR UPDATE`,
      [normalizedEmail],
    );

    const user = userResult.rows[0];

    if (!user || !user.password_hash || !user.is_active) {
      await writeAuditLog(client, {
        action: "login_failed",
        metadata: { reason: "invalid_credentials" },
        ...metadata,
      });

      await client.query("COMMIT");
      throw new AuthError("Invalid email or password.", 401);
    }

    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      await writeAuditLog(client, {
        actorUserId: user.id,
        action: "login_blocked",
        targetType: "user",
        targetId: user.id,
        metadata: { reason: "account_locked" },
        ...metadata,
      });

      await client.query("COMMIT");
      throw new AuthError("Invalid email or password.", 401);
    }

    const passwordMatches = await argon2.verify(user.password_hash, password);

    if (!passwordMatches) {
      const failedAttempts = user.locked_until
        ? 1
        : Number(user.failed_login_attempts) + 1;

      const shouldLock = failedAttempts >= MAX_FAILED_ATTEMPTS;

      await client.query(
        `UPDATE users
         SET
           failed_login_attempts = $2,
           locked_until = CASE
             WHEN $3 THEN NOW() + ($4 * INTERVAL '1 minute')
             ELSE NULL
           END,
           updated_at = NOW()
         WHERE id = $1`,
        [user.id, failedAttempts, shouldLock, LOCK_DURATION_MINUTES],
      );

      await writeAuditLog(client, {
        actorUserId: user.id,
        action: shouldLock ? "account_locked" : "login_failed",
        targetType: "user",
        targetId: user.id,
        metadata: {
          failedAttempts,
          locked: shouldLock,
        },
        ...metadata,
      });

      await client.query("COMMIT");
      throw new AuthError("Invalid email or password.", 401);
    }

    await client.query(
      `UPDATE users
       SET
         failed_login_attempts = 0,
         locked_until = NULL,
         last_login_at = NOW(),
         updated_at = NOW()
       WHERE id = $1`,
      [user.id],
    );

    const rolesResult = await client.query(
      `SELECT r.name
       FROM roles r
       INNER JOIN user_roles ur ON ur.role_id = r.id
       WHERE ur.user_id = $1
       ORDER BY r.name`,
      [user.id],
    );

    await writeAuditLog(client, {
      actorUserId: user.id,
      action: "login_success",
      targetType: "user",
      targetId: user.id,
      ...metadata,
    });

    await client.query("COMMIT");

    return {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      phone: user.phone,
      roles: rolesResult.rows.map((role) => role.name),
      sessionVersion: user.session_version,
    };
  } catch (error) {
    if (error instanceof AuthError) {
      throw error;
    }

    try {
      await client.query("ROLLBACK");
    } catch {
      // Preserve the original database error.
    }

    throw error;
  } finally {
    client.release();
  }
}
