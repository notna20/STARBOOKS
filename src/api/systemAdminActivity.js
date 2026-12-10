const LOCAL_ACTIVITY_KEY = "starbooks-system-admin-activity";

export function appendLocalSystemActivity(message) {
  if (typeof localStorage === "undefined") return;

  try {
    const existing = JSON.parse(localStorage.getItem(LOCAL_ACTIVITY_KEY) || "[]");
    const activity = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      message,
      created_at: new Date().toISOString(),
    };
    localStorage.setItem(LOCAL_ACTIVITY_KEY, JSON.stringify([activity, ...existing].slice(0, 30)));
  } catch {
    // Activity is supplementary in local mode; a storage failure should not block module actions.
  }
}

export function getLocalSystemActivities() {
  if (typeof localStorage === "undefined") return [];
  try {
    const activities = JSON.parse(localStorage.getItem(LOCAL_ACTIVITY_KEY) || "[]");
    return Array.isArray(activities) ? activities : [];
  } catch {
    return [];
  }
}
