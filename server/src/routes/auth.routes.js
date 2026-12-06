import { Router } from "express";
import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";
import {
  AuthError,
  authenticateUser,
  registerUser,
} from "../services/auth.service.js";
import { requireAuthentication } from "../middleware/auth.middleware.js";

const router = Router();

const expectedOrigin = new URL(env.CORS_ORIGIN).origin;

function requireSameOrigin(req, res, next) {
  const origin = req.get("origin");

  if (!origin || origin !== expectedOrigin) {
    return res.status(403).json({
      success: false,
      message: "Request origin not permitted.",
    });
  }

  return next();
}

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many sign-in attempts. Please try again later.",
  },
});

const registrationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many registration attempts. Please try again later.",
  },
});

function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
}

function saveSession(req) {
  return new Promise((resolve, reject) => {
    req.session.save((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
}

function destroySession(req) {
  return new Promise((resolve, reject) => {
    req.session.destroy((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
}

function clearSessionCookie(res) {
  res.clearCookie("jb.sid", {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}

router.post(
  "/register",
  requireSameOrigin,
  registrationLimiter,
  async (req, res, next) => {
    try {
      const user = await registerUser(req.body || {}, req);

      return res.status(201).json({
        success: true,
        message: "Your account has been created. Please sign in.",
        data: { user },
      });
    } catch (error) {
      if (error instanceof AuthError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }

      return next(error);
    }
  },
);

router.post(
  "/login",
  requireSameOrigin,
  loginLimiter,
  async (req, res, next) => {
    try {
      const user = await authenticateUser(req.body || {}, req);

      await regenerateSession(req);

      req.session.user = {
        id: user.id,
        sessionVersion: user.sessionVersion,
      };

      await saveSession(req);

      return res.status(200).json({
        success: true,
        message: "Signed in successfully.",
        data: {
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone,
            roles: user.roles,
          },
        },
      });
    } catch (error) {
      if (error instanceof AuthError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }

      return next(error);
    }
  },
);

router.post("/logout", requireSameOrigin, async (req, res, next) => {
  try {
    await destroySession(req);
    clearSessionCookie(res);

    return res.status(200).json({
      success: true,
      message: "Signed out successfully.",
    });
  } catch (error) {
    return next(error);
  }
});

router.get("/me", requireAuthentication, (req, res) => {
  return res.status(200).json({
    success: true,
    data: { user: req.user },
  });
});

export default router;
