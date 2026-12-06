import { pool } from "../config/database.js";
import { env } from "../config/env.js";

export async function requireAuthentication(req, res, next) {
  try {
    const userId = req.session?.user?.id;
    const sessionVersion = req.session?.user?.sessionVersion;

    if (!userId || sessionVersion === undefined) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const result = await pool.query(
      `SELECT
        u.id,
        u.email,
        u.first_name,
        u.last_name,
        u.phone,
        u.is_active,
        u.session_version,
        ARRAY_AGG(r.name ORDER BY r.name)
          FILTER (WHERE r.name IS NOT NULL) AS roles
      FROM users u
      LEFT JOIN user_roles ur ON ur.user_id = u.id
      LEFT JOIN roles r ON r.id = ur.role_id
      WHERE u.id = $1
      GROUP BY u.id
      LIMIT 1`,
      [userId],
    );

    const user = result.rows[0];

    if (
      !user ||
      !user.is_active ||
      Number(user.session_version) !== Number(sessionVersion)
    ) {
      return req.session.destroy((error) => {
        if (error) {
          return next(error);
        }

        res.clearCookie("jb.sid", {
          httpOnly: true,
          secure: env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
        });

        return res.status(401).json({
          success: false,
          message: "Your session is no longer valid. Please sign in again.",
        });
      });
    }

    req.user = {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      phone: user.phone,
      roles: user.roles || [],
    };

    return next();
  } catch (error) {
    return next(error);
  }
}

export function requireRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const hasPermission = allowedRoles.some((role) =>
      req.user.roles.includes(role),
    );

    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource.",
      });
    }

    return next();
  };
}
