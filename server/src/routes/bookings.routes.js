import { Router } from "express";
import {
  requireAuthentication,
  requireRoles,
} from "../middleware/auth.middleware.js";
import {
  BookingsError,
  createBooking,
  getBooking,
  getBookingOptions,
  listBookings,
  updateBooking,
  updateBookingStatus,
} from "../services/bookings.service.js";

const router = Router();
const managers = ["owner", "admin", "manager"];
const internalRoles = [...managers, "staff"];
router.use(requireAuthentication);

function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res)).catch((error) => {
      if (error instanceof BookingsError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }
      return next(error);
    });
  };
}

router.get(
  "/options",
  requireRoles(...managers),
  asyncHandler(async (_req, res) => {
    const options = await getBookingOptions();
    res.json({ success: true, data: options });
  }),
);

router.get(
  "/",
  requireRoles(...internalRoles),
  asyncHandler(async (req, res) => {
    const result = await listBookings(req.query, req.user);
    res.json({ success: true, data: result });
  }),
);

router.post(
  "/",
  requireRoles(...managers),
  asyncHandler(async (req, res) => {
    const booking = await createBooking(req.body, req.user);
    res.status(201).json({ success: true, data: { booking } });
  }),
);

router.get(
  "/:id",
  requireRoles(...internalRoles),
  asyncHandler(async (req, res) => {
    const booking = await getBooking(req.params.id, req.user);
    res.json({ success: true, data: { booking } });
  }),
);

router.patch(
  "/:id/status",
  requireRoles(...managers),
  asyncHandler(async (req, res) => {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body) ||
      Object.keys(req.body).some((field) => field !== "status")
    ) {
      throw new BookingsError("A valid booking status is required.");
    }
    const booking = await updateBookingStatus(
      req.params.id,
      req.body.status,
      req.user,
    );
    res.json({ success: true, data: { booking } });
  }),
);

router.patch(
  "/:id",
  requireRoles(...managers),
  asyncHandler(async (req, res) => {
    const booking = await updateBooking(req.params.id, req.body, req.user);
    res.json({ success: true, data: { booking } });
  }),
);

export default router;
