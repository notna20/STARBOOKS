import { request } from "../auth/api";

const csrf = () => request("/sanctum/csrf-cookie");
const NOTIFICATION_KEY = "starbooks.notifications.mock.v1";
const MESSAGE_KEY = "starbooks.messages.mock.v1";
const read = (key) => { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; } };
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

export async function fetchNotificationsRequest() {
  try { const data = await request("/api/notifications"); return data; }
  catch (error) { if (error.status) throw error; const notifications = read(NOTIFICATION_KEY); return { notifications, unread_count: notifications.filter((item) => !item.is_read).length }; }
}
export async function markNotificationReadRequest(id) {
  try { await csrf(); return await request(`/api/notifications/${id}/read`, { method: "PUT" }); }
  catch (error) { if (error.status) throw error; const items = read(NOTIFICATION_KEY).map((item) => String(item.id) === String(id) ? { ...item, is_read: true } : item); write(NOTIFICATION_KEY, items); return {}; }
}
export async function markAllNotificationsReadRequest() {
  try { await csrf(); return await request("/api/notifications/read-all", { method: "POST" }); }
  catch (error) { if (error.status) throw error; write(NOTIFICATION_KEY, read(NOTIFICATION_KEY).map((item) => ({ ...item, is_read: true }))); return {}; }
}
export async function fetchCollaborationCountsRequest() {
  try { const [notifications, messages] = await Promise.all([request("/api/notifications/unread-count"), request("/api/messages/unread-count")]); return { notifications: notifications.unread_count ?? 0, messages: messages.unread_count ?? 0 }; }
  catch { return { notifications: read(NOTIFICATION_KEY).filter((item) => !item.is_read).length, messages: read(MESSAGE_KEY).filter((item) => !item.is_read).length }; }
}
export async function fetchMessageContactsRequest() {
  try { const data = await request("/api/messages/contacts"); return data.contacts ?? []; }
  catch (error) { if (error.status) throw error; return []; }
}
export async function fetchConversationsRequest() {
  try { const data = await request("/api/messages"); return data.conversations ?? []; }
  catch (error) {
    if (error.status) throw error;
    const items = read(MESSAGE_KEY);
    return [...new Set(items.map((item) => item.contact_id))].filter(Boolean).map((contactId) => {
      const thread = items.filter((item) => String(item.contact_id) === String(contactId));
      return { contact: thread[0]?.contact ?? { id: contactId, name: "Class contact", role: "student" }, last_message: thread.at(-1), unread_count: thread.filter((item) => !item.is_read && item.sender_id !== "me").length };
    });
  }
}
export async function fetchMessageThreadRequest(contactId) {
  try { const data = await request(`/api/messages/${contactId}`); return data.messages ?? []; }
  catch (error) { if (error.status) throw error; return read(MESSAGE_KEY).filter((item) => String(item.contact_id) === String(contactId)); }
}
export async function sendMessageRequest(contactId, body) {
  try { await csrf(); const data = await request(`/api/messages/${contactId}`, { method: "POST", body: JSON.stringify({ body }) }); return data.message; }
  catch (error) {
    if (error.status) throw error;
    const item = { id: `local-${Date.now()}`, sender_id: "me", receiver_id: contactId, contact_id: contactId, body, is_read: true, created_at: new Date().toISOString() };
    write(MESSAGE_KEY, [...read(MESSAGE_KEY), item]); return item;
  }
}
