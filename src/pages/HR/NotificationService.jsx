// notificationService.js
// Stores notifications in localStorage keyed by empId

const NOTIF_KEY = (empId) => `notifications_${empId}`;

export const addNotification = (empId, notification) => {
  if (!empId) return;
  const existing = getNotifications(empId);
  const newNotif = {
    id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    read: false,
    ...notification,
  };
  const updated = [newNotif, ...existing].slice(0, 50); // keep latest 50
  localStorage.setItem(NOTIF_KEY(empId), JSON.stringify(updated));
  return newNotif;
};

export const getNotifications = (empId) => {
  if (!empId) return [];
  try {
    return JSON.parse(localStorage.getItem(NOTIF_KEY(empId)) || "[]");
  } catch {
    return [];
  }
};

export const markAllRead = (empId) => {
  const notifs = getNotifications(empId).map((n) => ({ ...n, read: true }));
  localStorage.setItem(NOTIF_KEY(empId), JSON.stringify(notifs));
};

export const markOneRead = (empId, notifId) => {
  const notifs = getNotifications(empId).map((n) =>
    n.id === notifId ? { ...n, read: true } : n
  );
  localStorage.setItem(NOTIF_KEY(empId), JSON.stringify(notifs));
};

export const clearAllNotifications = (empId) => {
  localStorage.removeItem(NOTIF_KEY(empId));
};

export const getUnreadCount = (empId) =>
  getNotifications(empId).filter((n) => !n.read).length;