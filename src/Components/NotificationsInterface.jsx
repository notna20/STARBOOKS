import { useEffect, useState } from "react";
import { fetchNotificationsRequest, markAllNotificationsReadRequest, markNotificationReadRequest } from "../api/collaboration";

const icons = { assignment: "📝", submission: "📥", announcement: "📣", comment: "💬", grade: "📊", system: "🔔" };
function relativeTime(value) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export default function NotificationsInterface({ onNavigate }) {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");

  async function refresh() {
    try { const data = await fetchNotificationsRequest(); setNotifications(data.notifications ?? []); setError(""); }
    catch (err) { setError(err.message || "Could not load notifications."); }
  }
  useEffect(() => {
    let active = true;
    const load = async () => { try { const data = await fetchNotificationsRequest(); if (active) setNotifications(data.notifications ?? []); } catch (err) { if (active) setError(err.message || "Could not load notifications."); } };
    load(); const timer = window.setInterval(load, 15000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  async function open(item) {
    if (!item.is_read) {
      try { await markNotificationReadRequest(item.id); } catch (err) { setError(err.message || "Could not update notification."); }
      setNotifications((items) => items.map((entry) => entry.id === item.id ? { ...entry, is_read: true } : entry));
    }
    onNavigate?.(item.target_route, item);
  }
  async function markAll() {
    try { await markAllNotificationsReadRequest(); setNotifications((items) => items.map((item) => ({ ...item, is_read: true }))); }
    catch (err) { setError(err.message || "Could not mark notifications as read."); }
  }

  const visible = filter === "Unread" ? notifications.filter((item) => !item.is_read) : notifications;
  return <section className="mx-auto max-w-4xl px-5 py-8 sm:px-8">
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">Updates</p><h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">Notifications</h1><p className="mt-2 text-sm text-slate-500">Class activity and important updates, all in one place.</p></div><button type="button" disabled={!notifications.some((item) => !item.is_read)} onClick={markAll} className="rounded-lg px-3 py-2 text-sm font-bold text-indigo-700 hover:bg-indigo-50 disabled:text-slate-400">Mark all as read</button></header>
    <div className="mb-4 flex gap-2">{["All", "Unread"].map((item) => <button key={item} type="button" onClick={() => setFilter(item)} className={`rounded-full px-4 py-2 text-sm font-bold ${filter === item ? "bg-slate-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"}`}>{item}{item === "Unread" && <span className="ml-2">{notifications.filter((entry) => !entry.is_read).length}</span>}</button>)}</div>
    {error && <p role="alert" className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error} <button type="button" onClick={refresh} className="ml-2 font-bold underline">Retry</button></p>}
    {visible.length ? <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">{visible.map((item) => <button key={item.id} type="button" onClick={() => open(item)} className={`flex w-full items-start gap-4 px-5 py-4 text-left transition hover:bg-slate-50 ${!item.is_read ? "bg-indigo-50/40" : ""}`}><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xl">{icons[item.type] ?? icons.system}</span><span className="min-w-0 flex-1"><span className="flex items-start justify-between gap-3"><span className={`text-sm ${item.is_read ? "font-semibold text-slate-800" : "font-extrabold text-slate-900"}`}>{item.title}</span><span className="shrink-0 text-xs text-slate-400">{relativeTime(item.created_at)}</span></span><span className="mt-1 block text-sm leading-5 text-slate-600">{item.message}</span></span>{!item.is_read && <span aria-label="Unread" className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-600"/>}</button>)}</div> : <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center"><span className="text-3xl">🔔</span><h2 className="mt-3 font-bold text-slate-800">{filter === "Unread" ? "You’re all caught up" : "No notifications yet"}</h2><p className="mt-1 text-sm text-slate-500">New class updates will appear here.</p></div>}
  </section>;
}
