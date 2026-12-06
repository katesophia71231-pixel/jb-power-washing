import { Router } from "express";

import {
  requireAuthentication,
  requireRoles,
} from "../middleware/auth.middleware.js";

import {
  CustomerPortalError,
  getCustomerPortalProfile,
  updateCustomerPortalProfile,
  getCustomerPortalOverview,
  getCustomerQuotes,
  getCustomerBookings,
  getCustomerBooking,
  getCustomerInvoices,
  getCustomerHistory,
} from "../services/customerPortal.service.js";

const router = Router();

router.use(requireAuthentication, requireRoles("customer"));

function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch((error) => {
      if (error instanceof CustomerPortalError) {
        return res.status(error.status).json({
          success: false,
          message: error.message,
        });
      }

      return next(error);
    });
  };
}

router.get(
  "/profile",
  asyncHandler(async (req, res) => {
    const profile = await getCustomerPortalProfile(req.user.id);

    res.json({
      success: true,
      data: { profile },
    });
  }),
);

router.patch(
  "/profile",
  asyncHandler(async (req, res) => {
    const profile = await updateCustomerPortalProfile(
      req.user.id,
      req.body || {},
    );

    res.json({
      success: true,
      message: "Your profile has been updated.",
      data: { profile },
    });
  }),
);

router.get(
  "/overview",
  asyncHandler(async (req, res) => {
    const overview = await getCustomerPortalOverview(req.user.id);

    res.json({
      success: true,
      data: overview,
    });
  }),
);

router.get(
  "/quotes",
  asyncHandler(async (req, res) => {
    const quotes = await getCustomerQuotes(req.user.id);

    res.json({
      success: true,
      data: { quotes },
    });
  }),
);

router.get(
  "/bookings",
  asyncHandler(async (req, res) => {
    const bookings = await getCustomerBookings(req.user.id);

    res.json({
      success: true,
      data: { bookings },
    });
  }),
);

router.get(
  "/bookings/:bookingId",
  asyncHandler(async (req, res) => {
    const booking = await getCustomerBooking(req.user.id, req.params.bookingId);

    res.json({
      success: true,
      data: { booking },
    });
  }),
);

router.get(
  "/invoices",
  asyncHandler(async (req, res) => {
    const result = await getCustomerInvoices(req.user.id);

    res.json({
      success: true,
      data: result,
    });
  }),
);

router.get(
  "/history",
  asyncHandler(async (req, res) => {
    const history = await getCustomerHistory(req.user.id);

    res.json({
      success: true,
      data: { history },
    });
  }),
);

export default router;
