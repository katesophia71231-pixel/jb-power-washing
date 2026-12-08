import { Router } from "express";
import {
  requireAuthentication,
  requireRoles,
} from "../middleware/auth.middleware.js";
import {
  NotificationsError,
  archiveNotification,
  bulkUpdateNotifications,
  emptyNotificationTrash,
  getNotifications,
  permanentlyDeleteNotification,
  restoreNotification,
  setNotificationRead,
  trashNotification,
  unarchiveNotification,
} from "../services/notifications.service.js";

const router = Router();

router.use(
  requireAuthentication,
  requireRoles("owner", "admin", "manager", "staff"),
);

function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch((error) => {
      if (error instanceof NotificationsError) {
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
  asyncHandler(async (req, res) => {
    const data = await getNotifications(req.user.id, {
      folder: req.query.folder || "all",
      search: req.query.search || "",
    });
    res.json({ success: true, data });
  }),
);

router.post(
  "/bulk",
  asyncHandler(async (req, res) => {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body) ||
      Object.keys(req.body).some((key) => !["action", "ids"].includes(key))
    ) {
      throw new NotificationsError("A valid bulk action and notification list are required.");
    }

    const result = await bulkUpdateNotifications(
      req.user.id,
      req.body?.action,
      req.body?.ids,
    );
    res.json({ success: true, data: result });
  }),
);

router.delete(
  "/trash",
  asyncHandler(async (req, res) => {
    const result = await emptyNotificationTrash(req.user.id);
    res.json({ success: true, data: result });
  }),
);

router.post(
  "/:notificationId/read",
  asyncHandler(async (req, res) => {
    const notification = await setNotificationRead(
      req.user.id,
      req.params.notificationId,
      true,
    );
    res.json({ success: true, data: { notification } });
  }),
);

router.post(
  "/:notificationId/unread",
  asyncHandler(async (req, res) => {
    const notification = await setNotificationRead(
      req.user.id,
      req.params.notificationId,
      false,
    );
    res.json({ success: true, data: { notification } });
  }),
);

router.post(
  "/:notificationId/archive",
  asyncHandler(async (req, res) => {
    const notification = await archiveNotification(
      req.user.id,
      req.params.notificationId,
    );
    res.json({ success: true, data: { notification } });
  }),
);

router.post(
  "/:notificationId/unarchive",
  asyncHandler(async (req, res) => {
    const notification = await unarchiveNotification(
      req.user.id,
      req.params.notificationId,
    );
    res.json({ success: true, data: { notification } });
  }),
);

router.post(
  "/:notificationId/trash",
  asyncHandler(async (req, res) => {
    const notification = await trashNotification(
      req.user.id,
      req.params.notificationId,
    );
    res.json({ success: true, data: { notification } });
  }),
);

router.post(
  "/:notificationId/restore",
  asyncHandler(async (req, res) => {
    const notification = await restoreNotification(
      req.user.id,
      req.params.notificationId,
    );
    res.json({ success: true, data: { notification } });
  }),
);

router.delete(
  "/:notificationId",
  asyncHandler(async (req, res) => {
    await permanentlyDeleteNotification(req.user.id, req.params.notificationId);
    res.json({ success: true });
  }),
);

export default router;
