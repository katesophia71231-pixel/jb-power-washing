import { Router } from "express";
import {
  getStaffMembers,
  getStaffMember,
  createStaffMember,
  updateStaffMember,
  deactivateStaffMember,
} from "../services/staff.service.js";
import {
  requireAuthentication,
  requireRoles,
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuthentication, requireRoles("owner", "admin", "manager"));

function handle(handler) {
  return async (req, res, next) => {
    try {
      await handler(req, res);
    } catch (error) {
      if (error.statusCode) {
        return res.status(error.statusCode).json({
          error: error.message,
        });
      }

      next(error);
    }
  };
}

router.get(
  "/",
  handle(async (req, res) => {
    const staff = await getStaffMembers();
    res.json({ data: { staff } });
  }),
);

router.get(
  "/:id",
  handle(async (req, res) => {
    const staffMember = await getStaffMember(req.params.id);
    res.json({ data: { staffMember } });
  }),
);

router.post(
  "/",
  handle(async (req, res) => {
    const staffMember = await createStaffMember(req.body);
    res.status(201).json({
      message: "Staff member created.",
      data: { staffMember },
    });
  }),
);

router.patch(
  "/:id",
  handle(async (req, res) => {
    const staffMember = await updateStaffMember(req.params.id, req.body);
    res.json({
      message: "Staff member updated.",
      data: { staffMember },
    });
  }),
);

router.delete(
  "/:id",
  handle(async (req, res) => {
    const result = await deactivateStaffMember(req.params.id);
    res.json(result);
  }),
);

export default router;
