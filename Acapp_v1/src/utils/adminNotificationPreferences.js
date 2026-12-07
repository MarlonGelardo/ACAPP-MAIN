export const DEFAULT_ADMIN_NOTIFICATION_PREFERENCES = {
  'System alerts': true,
  'User activity reports': true,
  'Backup notifications': true,
  'Login anomalies': true,
};

function getStorageKey() {
  return `acapp.admin.notificationPreferences.${localStorage.getItem('username') || 'default'}`;
}

export function getAdminNotificationPreferences() {
  try {
    const stored = JSON.parse(localStorage.getItem(getStorageKey()) || '{}');
    return { ...DEFAULT_ADMIN_NOTIFICATION_PREFERENCES, ...(stored && typeof stored === 'object' ? stored : {}) };
  } catch {
    return { ...DEFAULT_ADMIN_NOTIFICATION_PREFERENCES };
  }
}

export function saveAdminNotificationPreferences(preferences) {
  localStorage.setItem(getStorageKey(), JSON.stringify(preferences));
}
