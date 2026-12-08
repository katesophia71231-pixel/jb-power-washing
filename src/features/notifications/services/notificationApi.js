import { apiRequest } from "../../../utils/apiRequest.js";

export async function fetchNotifications({ folder = "all", search = "" } = {}) {
  const params = new URLSearchParams({ folder });
  if (search) params.set("search", search);
  return apiRequest(`/notifications?${params.toString()}`);
}

export async function performNotificationAction(id, action) {
  const paths = {
    markRead: "read",
    markUnread: "unread",
    archive: "archive",
    unarchive: "unarchive",
    trash: "trash",
    restore: "restore",
  };
  const path = paths[action];

  if (!path) {
    throw new Error("Unsupported notification action.");
  }

  return apiRequest(`/notifications/${encodeURIComponent(id)}/${path}`, {
    method: "POST",
  });
}

export async function updateNotificationsInBulk(action, ids) {
  let affectedCount = 0;

  for (let index = 0; index < ids.length; index += 100) {
    const result = await apiRequest("/notifications/bulk", {
      method: "POST",
      body: JSON.stringify({ action, ids: ids.slice(index, index + 100) }),
    });
    affectedCount += result.data.affectedCount;
  }

  return { data: { affectedCount } };
}

export function permanentlyDeleteNotification(id) {
  return apiRequest(`/notifications/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function emptyNotificationTrash() {
  return apiRequest("/notifications/trash", {
    method: "DELETE",
  });
}
