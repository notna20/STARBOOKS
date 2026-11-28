import { useEffect, useMemo, useState } from "react";
import { fetchConversationsRequest, fetchMessageContactsRequest, fetchMessageThreadRequest, sendMessageRequest } from "../api/collaboration";

const EMOJIS = ["😊", "😂", "😍", "🥰", "👍", "👏", "🙏", "📚", "✏️", "🎓", "❤️", "💙", "✅", "⭐", "🤔", "🎉"];
const initials = (name = "") => name.trim().split(/\s+/).slice(0, 2).map((word) => word[0] ?? "").join("").toUpperCase() || "?";
const timeLabel = (date) => date ? new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(date)) : "";

export default function MessagingInterface({ user }) {
  const [contacts, setContacts] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [composeOpen, setComposeOpen] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function refreshConversations() {
    try { setConversations(await fetchConversationsRequest()); setError(""); }
    catch (err) { setError(err.message || "Could not load conversations."); }
  }
  useEffect(() => {
    let active = true;
    Promise.all([fetchMessageContactsRequest(), fetchConversationsRequest()])
      .then(([people, threads]) => { if (!active) return; setContacts(people); setConversations(threads); if (threads.length) setActiveContact(threads[0].contact); })
      .catch((err) => active && setError(err.message || "Could not load messages."))
      .finally(() => active && setLoading(false));
    const timer = window.setInterval(() => { if (active) refreshConversations(); }, 12000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  useEffect(() => {
    if (!activeContact?.id) return undefined;
    let active = true;
    const refreshThread = () => fetchMessageThreadRequest(activeContact.id).then((items) => active && setMessages(items)).catch((err) => active && setError(err.message || "Could not load this conversation."));
    refreshThread();
    const timer = window.setInterval(refreshThread, 8000);
    return () => { active = false; window.clearInterval(timer); };
  }, [activeContact?.id]);

  const filteredConversations = useMemo(() => conversations.filter((thread) => thread.contact?.name?.toLowerCase().includes(search.trim().toLowerCase())), [conversations, search]);
  async function send(event) {
    event?.preventDefault();
    const body = draft.trim();
    if (!body || !activeContact || sending) return;
    setSending(true); setError("");
    try { const message = await sendMessageRequest(activeContact.id, body); setMessages((items) => [...items, message]); setDraft(""); setEmojiOpen(false); await refreshConversations(); }
    catch (err) { setError(err.message || "Could not send this message."); }
    finally { setSending(false); }
  }

  return <section className="h-[calc(100vh-4rem)] min-h-[560px] p-4 sm:p-6"><div className="mx-auto flex h-full max-w-7xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <aside className={`${activeContact ? "hidden sm:flex" : "flex"} w-full shrink-0 flex-col border-r border-slate-200 bg-white sm:w-80 lg:w-96`}><header className="border-b border-slate-100 p-5"><div className="flex items-center justify-between gap-2"><h1 className="text-2xl font-extrabold text-slate-900">Chats</h1><button type="button" onClick={() => setComposeOpen(true)} className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800">New Message</button></div><label className="mt-4 block"><span className="sr-only">Search messages or people</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search messages or people..." className="w-full rounded-xl bg-slate-100 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-200"/></label></header>
      <div className="flex-1 overflow-y-auto">{loading ? <p className="p-5 text-sm text-slate-500">Loading chats…</p> : filteredConversations.length ? filteredConversations.map((thread) => <button key={thread.contact.id} type="button" onClick={() => setActiveContact(thread.contact)} className={`flex w-full items-center gap-3 border-b border-slate-100 p-4 text-left hover:bg-slate-50 ${String(activeContact?.id) === String(thread.contact.id) ? "bg-indigo-50/70" : ""}`}><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-indigo-100 to-rose-100 text-sm font-extrabold text-indigo-800">{initials(thread.contact.name)}</span><span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><span className="truncate text-sm font-bold text-slate-900">{thread.contact.name}</span><span className="text-[10px] text-slate-400">{timeLabel(thread.last_message?.created_at)}</span></span><span className="mt-0.5 flex items-center gap-2"><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">{thread.contact.role === "teacher" ? "Teacher" : "Student"}</span><span className={`truncate text-xs ${thread.unread_count ? "font-bold text-slate-800" : "text-slate-500"}`}>{thread.last_message?.body}</span></span></span>{thread.unread_count > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold text-white">{thread.unread_count}</span>}</button>) : <div className="px-6 py-12 text-center"><p className="text-sm font-semibold text-slate-700">{search ? "No matching conversations" : "No conversations yet"}</p><button type="button" onClick={() => setComposeOpen(true)} className="mt-2 text-sm font-bold text-indigo-700">Start a chat</button></div>}</div>
    </aside>
    <main className={`${activeContact ? "flex" : "hidden sm:flex"} min-w-0 flex-1 flex-col bg-slate-50`}>
      {activeContact ? <><header className="flex h-[76px] shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 sm:px-6"><button type="button" onClick={() => setActiveContact(null)} aria-label="Back to chats" className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100 sm:hidden">←</button><span className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 text-sm font-extrabold text-indigo-800">{initials(activeContact.name)}</span><span><span className="block font-bold text-slate-900">{activeContact.name}</span><span className="text-xs text-slate-500">{activeContact.role === "teacher" ? "Teacher" : "Student"}</span></span></header>
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">{messages.length ? messages.map((message) => { const mine = String(message.sender_id) === String(user?.id) || message.sender_id === "me"; return <div key={message.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}><div className={`max-w-[82%] sm:max-w-[70%]`}><div className={`whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-5 ${mine ? "rounded-br-md bg-indigo-700 text-white" : "rounded-bl-md border border-slate-200 bg-white text-slate-800"}`}>{message.body}</div><p className={`mt-1 text-[10px] text-slate-400 ${mine ? "text-right" : ""}`}>{timeLabel(message.created_at)}</p></div></div>; }) : <div className="flex h-full flex-col items-center justify-center text-center"><span className="text-4xl">💬</span><h2 className="mt-3 font-bold text-slate-800">Say hello to {activeContact.name.split(" ")[0]}</h2><p className="mt-1 text-sm text-slate-500">Messages are visible only to you and this person.</p></div>}</div>
        <form onSubmit={send} className="relative flex shrink-0 items-center gap-2 border-t border-slate-200 bg-white p-3 sm:p-4"><div className="relative"><button type="button" aria-label="Choose emoji" aria-expanded={emojiOpen} onClick={() => setEmojiOpen((open) => !open)} className="flex h-10 w-10 items-center justify-center rounded-full text-xl hover:bg-slate-100">😊</button>{emojiOpen && <div className="absolute bottom-12 left-0 z-20 grid w-52 grid-cols-4 gap-1 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">{EMOJIS.map((emoji) => <button key={emoji} type="button" onClick={() => setDraft((text) => `${text}${emoji}`)} className="rounded-lg p-2 text-xl hover:bg-slate-100">{emoji}</button>)}</div>}</div><input value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) send(event); }} placeholder="Type a message..." maxLength={5000} className="min-w-0 flex-1 rounded-full bg-slate-100 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-200"/><button type="submit" disabled={!draft.trim() || sending} className="rounded-full bg-indigo-700 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50">{sending ? "Sending…" : "Send"}</button></form>
      </> : <div className="flex flex-1 flex-col items-center justify-center p-8 text-center"><span className="text-5xl">💬</span><h2 className="mt-4 text-xl font-extrabold text-slate-800">Your messages</h2><p className="mt-2 max-w-sm text-sm text-slate-500">Choose a conversation or start a new message with someone from your classes.</p><button type="button" onClick={() => setComposeOpen(true)} className="mt-5 rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-800">New Message</button></div>}
      {error && <p role="alert" className="border-t border-rose-100 bg-rose-50 px-4 py-2 text-xs text-rose-700">{error}</p>}
    </main>
  </div>
  {composeOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4" onMouseDown={(event) => event.target === event.currentTarget && setComposeOpen(false)}><section role="dialog" aria-modal="true" aria-labelledby="new-message-title" className="max-h-[80vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl"><div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Compose</p><h2 id="new-message-title" className="mt-1 text-xl font-extrabold text-slate-900">New Message</h2></div><button type="button" onClick={() => setComposeOpen(false)} className="rounded-lg p-2 text-xl text-slate-400 hover:bg-slate-100">×</button></div><p className="mt-3 text-sm text-slate-500">Select a {user?.role === "teacher" ? "student enrolled in your classes" : "teacher of one of your classes"}.</p><div className="mt-4 divide-y divide-slate-100">{contacts.map((contact) => <button key={contact.id} type="button" onClick={() => { setActiveContact(contact); setComposeOpen(false); }} className="flex w-full items-center gap-3 rounded-lg p-3 text-left hover:bg-slate-50"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-xs font-extrabold text-indigo-800">{initials(contact.name)}</span><span className="min-w-0"><span className="block truncate text-sm font-bold text-slate-800">{contact.name}</span><span className="text-xs text-slate-500">{contact.role === "teacher" ? "Teacher" : "Student"} · {contact.email}</span></span></button>)}{!contacts.length && <p className="py-8 text-center text-sm text-slate-500">No eligible contacts are available yet.</p>}</div></section></div>}
  </section>;
}
