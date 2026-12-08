import { Router } from "express";
import {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deactivateCustomer,
} from "../services/customers.service.js";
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
    const customers = await getCustomers();
    res.json({ data: { customers } });
  }),
);

router.get(
  "/:id",
  handle(async (req, res) => {
    const customer = await getCustomer(req.params.id);
    res.json({ data: { customer } });
  }),
);

router.post(
  "/",
  handle(async (req, res) => {
    const customer = await createCustomer(req.body);
    res.status(201).json({
      message: "Customer created.",
      data: { customer },
    });
  }),
);

router.patch(
  "/:id",
  handle(async (req, res) => {
    const customer = await updateCustomer(req.params.id, req.body);
    res.json({
      message: "Customer updated.",
      data: { customer },
    });
  }),
);

router.delete(
  "/:id",
  handle(async (req, res) => {
    const result = await deactivateCustomer(req.params.id);
    res.json(result);
  }),
);

export default router;
