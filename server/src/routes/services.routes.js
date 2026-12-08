import { Router } from "express";
import {
  requireAuthentication,
  requireRoles,
} from "../middleware/auth.middleware.js";
import {
  createService,
  listActiveServices,
  ServicesError,
} from "../services/services.service.js";

const router = Router();
router.use(requireAuthentication, requireRoles("owner", "admin", "manager", "staff"));

function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res)).catch((error) => {
      if (error instanceof ServicesError) {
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
  "/",
  asyncHandler(async (_req, res) => {
    const services = await listActiveServices();
    res.json({ success: true, data: { services } });
  }),
);

router.post(
  "/",
  requireRoles("owner", "admin", "manager"),
  asyncHandler(async (req, res) => {
    const service = await createService(req.body);
    res.status(201).json({ success: true, data: { service } });
  }),
);

export default router;
