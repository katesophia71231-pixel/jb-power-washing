import { pool } from "../config/database.js";

export class NotificationsError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "NotificationsError";
    this.statusCode = statusCode;
  }
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const notificationFields = `
  id,
  title,
  message,
  category,
  type,
  priority,
  is_read,
  read_at,
  archived_at,
  deleted_at,
  created_at
`;

function validateId(id) {
  if (typeof id !== "string" || !UUID_PATTERN.test(id)) {
    throw new NotificationsError("Notification not found.", 404);
  }
}

function mapNotification(row) {
  return {
    id: row.id,
    title: row.title,
    message: row.message,
    category: row.category,
    type: row.type,
    priority: row.priority,
    isRead: row.is_read,
    readAt: row.read_at,
    archivedAt: row.archived_at,
    deletedAt: row.deleted_at,
    createdAt: row.created_at,
  };
}

export async function getNotifications(userId, { folder = "all", search = "" }) {
  const folders = {
    all: "deleted_at IS NULL",
    inbox: "archived_at IS NULL AND deleted_at IS NULL",
    archived: "archived_at IS NOT NULL AND deleted_at IS NULL",
    trash: "deleted_at IS NOT NULL",
  };

  if (!Object.hasOwn(folders, folder)) {
    throw new NotificationsError("Select a valid notification folder.");
  }

  if (typeof search !== "string" || search.length > 200) {
    throw new NotificationsError("Search must be 200 characters or fewer.");
  }

  const term = search.trim() ? `%${search.trim()}%` : null;
  const [notificationsResult, countResult] = await Promise.all([
    pool.query(
      `SELECT ${notificationFields}
       FROM public.notifications
       WHERE user_id = $1
         AND ${folders[folder]}
         AND (
           $2::text IS NULL
           OR title ILIKE $2
           OR message ILIKE $2
           OR category ILIKE $2
         )
       ORDER BY created_at DESC, id DESC`,
      [userId, term],
    ),
    pool.query(
      `SELECT COUNT(*)::int AS unread_count
       FROM public.notifications
       WHERE user_id = $1
         AND NOT is_read
         AND archived_at IS NULL
         AND deleted_at IS NULL`,
      [userId],
    ),
  ]);

  return {
    notifications: notificationsResult.rows.map(mapNotification),
    unreadCount: countResult.rows[0].unread_count,
  };
}

async function updateNotification(
  userId,
  id,
  query,
  values = [],
  additionalWhere = "",
) {
  validateId(id);
  const result = await pool.query(
    `UPDATE public.notifications
     SET ${query}
     WHERE id = $1 AND user_id = $2 ${additionalWhere}
     RETURNING ${notificationFields}`,
    [id, userId, ...values],
  );

  if (!result.rows[0]) {
    throw new NotificationsError("Notification not found.", 404);
  }

  return mapNotification(result.rows[0]);
}

export function setNotificationRead(userId, id, isRead) {
  return updateNotification(
    userId,
    id,
    "is_read = $3, read_at = CASE WHEN $3 THEN COALESCE(read_at, NOW()) ELSE NULL END",
    [isRead],
    "AND deleted_at IS NULL",
  );
}

export async function archiveNotification(userId, id) {
  validateId(id);
  const result = await pool.query(
    `UPDATE public.notifications
     SET archived_at = COALESCE(archived_at, NOW())
     WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL
     RETURNING ${notificationFields}`,
    [id, userId],
  );

  if (!result.rows[0]) {
    throw new NotificationsError("Notification not found.", 404);
  }

  return mapNotification(result.rows[0]);
}

export async function unarchiveNotification(userId, id) {
  validateId(id);
  const result = await pool.query(
    `UPDATE public.notifications
     SET archived_at = NULL
     WHERE id = $1
       AND user_id = $2
       AND archived_at IS NOT NULL
       AND deleted_at IS NULL
     RETURNING ${notificationFields}`,
    [id, userId],
  );

  if (!result.rows[0]) {
    throw new NotificationsError("Archived notification not found.", 404);
  }

  return mapNotification(result.rows[0]);
}

export async function trashNotification(userId, id) {
  validateId(id);
  const result = await pool.query(
    `UPDATE public.notifications
     SET deleted_at = NOW()
     WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL
     RETURNING ${notificationFields}`,
    [id, userId],
  );

  if (!result.rows[0]) {
    throw new NotificationsError("Notification not found.", 404);
  }

  return mapNotification(result.rows[0]);
}

export async function restoreNotification(userId, id) {
  validateId(id);
  const result = await pool.query(
    `UPDATE public.notifications
     SET deleted_at = NULL
     WHERE id = $1 AND user_id = $2 AND deleted_at IS NOT NULL
     RETURNING ${notificationFields}`,
    [id, userId],
  );

  if (!result.rows[0]) {
    throw new NotificationsError("Deleted notification not found.", 404);
  }

  return mapNotification(result.rows[0]);
}

export async function permanentlyDeleteNotification(userId, id) {
  validateId(id);
  const result = await pool.query(
    `DELETE FROM public.notifications
     WHERE id = $1 AND user_id = $2 AND deleted_at IS NOT NULL
     RETURNING id`,
    [id, userId],
  );

  if (!result.rowCount) {
    throw new NotificationsError(
      "Only notifications in the Recycle Bin can be permanently deleted.",
      409,
    );
  }
}

function validateIds(ids) {
  if (
    !Array.isArray(ids) ||
    ids.length < 1 ||
    ids.length > 100 ||
    ids.some((id) => typeof id !== "string" || !UUID_PATTERN.test(id))
  ) {
    throw new NotificationsError(
      "Select between 1 and 100 valid notifications.",
    );
  }

  return [...new Set(ids)];
}

const bulkActions = {
  markRead: {
    sql: "UPDATE public.notifications SET is_read = TRUE, read_at = COALESCE(read_at, NOW())",
    where: "AND deleted_at IS NULL",
  },
  markUnread: {
    sql: "UPDATE public.notifications SET is_read = FALSE, read_at = NULL",
    where: "AND deleted_at IS NULL",
  },
  archive: {
    sql: "UPDATE public.notifications SET archived_at = COALESCE(archived_at, NOW())",
    where: "AND deleted_at IS NULL",
  },
  unarchive: {
    sql: "UPDATE public.notifications SET archived_at = NULL",
    where: "AND archived_at IS NOT NULL AND deleted_at IS NULL",
  },
  trash: {
    sql: "UPDATE public.notifications SET deleted_at = NOW()",
    where: "AND deleted_at IS NULL",
  },
  restore: {
    sql: "UPDATE public.notifications SET deleted_at = NULL",
    where: "AND deleted_at IS NOT NULL",
  },
};

export async function bulkUpdateNotifications(userId, action, ids) {
  const notificationIds = validateIds(ids);

  if (action === "permanentlyDelete") {
    const result = await pool.query(
      `DELETE FROM public.notifications
       WHERE user_id = $1
         AND id = ANY($2::uuid[])
         AND deleted_at IS NOT NULL
       RETURNING id`,
      [userId, notificationIds],
    );
    return { affectedCount: result.rowCount };
  }

  const operation = bulkActions[action];

  if (!operation) {
    throw new NotificationsError("Select a valid bulk action.");
  }

  const result = await pool.query(
    `${operation.sql}
     WHERE user_id = $1
       AND id = ANY($2::uuid[])
       ${operation.where}
     RETURNING id`,
    [userId, notificationIds],
  );

  return { affectedCount: result.rowCount };
}

export async function emptyNotificationTrash(userId) {
  const result = await pool.query(
    `DELETE FROM public.notifications
     WHERE user_id = $1 AND deleted_at IS NOT NULL`,
    [userId],
  );

  return { deletedCount: result.rowCount };
}

export async function createWorkspaceNotification(
  client,
  { title, message, category, type = "info", priority = "normal" },
) {
  await client.query(
    `INSERT INTO public.notifications (
       user_id,
       title,
       message,
       category,
       type,
       priority
     )
     SELECT DISTINCT
       recipient.id,
       $2,
       $3,
       $4,
       $5,
       $6
     FROM public.users recipient
     JOIN public.user_roles user_role ON user_role.user_id = recipient.id
     JOIN public.roles role ON role.id = user_role.role_id
     WHERE recipient.is_active
       AND role.name IN ('owner', 'admin', 'manager', 'staff')`,
    [title, message, category, type, priority],
  );
}

export async function createBookingNotification(
  client,
  {
    title,
    message,
    assignedStaffId = null,
    previousStaffId = null,
    type = "info",
  },
) {
  await client.query(
    `INSERT INTO public.notifications (
       user_id,
       title,
       message,
       category,
       type,
       priority
     )
     SELECT DISTINCT
       recipient.id,
       $1,
       $2,
       'Bookings',
       $3,
       'normal'
     FROM public.users recipient
     LEFT JOIN public.user_roles user_role ON user_role.user_id = recipient.id
     LEFT JOIN public.roles role ON role.id = user_role.role_id
     WHERE recipient.is_active
       AND (
         role.name IN ('owner', 'admin', 'manager')
         OR recipient.id IN (
           SELECT user_id
           FROM public.staff_members
           WHERE id = ANY($4::uuid[]) AND user_id IS NOT NULL
         )
       )`,
    [
      title,
      message,
      type,
      [assignedStaffId, previousStaffId].filter(Boolean),
    ],
  );
}
