import express from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";

import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./routes/auth.routes.js";
import customerPortalRoutes from "./routes/customerPortal.routes.js";
import staffRoutes from "./routes/staff.routes.js";
import customersRoutes from "./routes/customers.routes.js";
import notificationsRoutes from "./routes/notifications.routes.js";
import bookingsRoutes from "./routes/bookings.routes.js";
import servicesRoutes from "./routes/services.routes.js";

import { env } from "./config/env.js";
import { sessionMiddleware } from "./config/session.js";

const app = express();

app.disable("x-powered-by");

app.use(helmet());

app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));

app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 120,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many requests. Please try again later.",
    },
  }),
);

app.use(sessionMiddleware);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "JB Power Washing API",
  });
});

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/customer-portal", customerPortalRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/customers", customersRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/bookings", bookingsRoutes);
app.use("/api/services", servicesRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found.",
  });
});

app.use((error, req, res, next) => {
  console.error("Unhandled API error:", error.message);

  res.status(500).json({
    success: false,
    message: "An unexpected server error occurred.",
  });
});

export default app;
