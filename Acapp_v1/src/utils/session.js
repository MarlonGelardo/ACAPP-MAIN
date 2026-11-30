const NOTIFICATION_READ_PREFIX = 'acapp.notifications.read.';

export function clearSessionPreservingNotifications() {
  const notificationKeys = Array.from(
    { length: localStorage.length },
    (_, index) => localStorage.key(index),
  ).filter(key => key && key.startsWith(NOTIFICATION_READ_PREFIX));
  const notificationStates = notificationKeys.map(key => [key, localStorage.getItem(key)]);

  localStorage.clear();
  notificationStates.forEach(([key, value]) => {
    if (value !== null) localStorage.setItem(key, value);
  });
}
