import { useState } from "react";

const STARTER_PROMPTS = [
  { label: "Summarize this module", icon: "✦" },
  { label: "Explain key concepts simply", icon: "◈" },
  { label: "Give me 5 practice questions", icon: "?" },
  { label: "Real-world examples", icon: "↗" },
];

const PREVIEW_MESSAGES = [
  { type: "student", text: "Can you help me understand this lesson?" },
  { type: "buddy", text: "Of course! Select a class or module above, then ask me anything about your lesson." },
];

function BuddyMark({ small = false }) {
  return <span className={`flex shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-rose-500 to-orange-400 text-white shadow-lg shadow-rose-500/20 ${small ? "h-9 w-9 text-base" : "h-16 w-16 text-3xl"}`} aria-hidden="true">✦</span>;
}

export default function AISTudyBuddy() {
  const [classChoice, setClassChoice] = useState("");
  const [moduleChoice, setModuleChoice] = useState("");
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([]);

  function sendMessage(event) {
    event.preventDefault();
    const text = prompt.trim();
    if (!text) return;
    setMessages((current) => [...current, { type: "student", text }, { type: "buddy", text: "I’m ready to help you explore that topic. Connect an AI service here when the study assistant is wired up." }]);
    setPrompt("");
  }

  function startNewChat() {
    setPrompt("");
    setMessages([]);
  }

  const visibleMessages = messages.length > 0 ? messages : PREVIEW_MESSAGES;

  return (
    <section className="flex min-h-full flex-col bg-slate-50 px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col">
        <header className="mb-5 flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between lg:p-6">
          <div><p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-rose-600">Your learning companion</p><h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">AI Study Buddy</h1><p className="mt-1 text-sm text-slate-500">Your personal STARBOOKS learning assistant</p></div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="sr-only" htmlFor="study-buddy-class">Select class</label>
            <select id="study-buddy-class" value={classChoice} onChange={(event) => setClassChoice(event.target.value)} className="min-w-44 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-700 outline-none transition focus:border-rose-400 focus:bg-white focus:ring-4 focus:ring-rose-100"><option value="">Select Class</option><option value="current-class">My enrolled class</option></select>
            <label className="sr-only" htmlFor="study-buddy-module">Select module</label>
            <select id="study-buddy-module" value={moduleChoice} onChange={(event) => setModuleChoice(event.target.value)} className="min-w-52 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-700 outline-none transition focus:border-rose-400 focus:bg-white focus:ring-4 focus:ring-rose-100"><option value="">Select Module / General Study</option><option value="general-study">General Study</option></select>
            <button type="button" onClick={startNewChat} className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-slate-800"><span className="text-lg leading-none">+</span> New Chat</button>
          </div>
        </header>

        <div className="relative flex min-h-[680px] flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex-1 overflow-y-auto px-4 pb-36 pt-8 sm:px-8 sm:pt-10 lg:px-16">
            {messages.length === 0 ? <div className="mx-auto max-w-3xl text-center"><BuddyMark /><h2 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">How can I help you learn today?</h2><p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">Choose a starter prompt or ask a question about your lessons. Your study space is ready whenever you are.</p><div className="mt-8 grid gap-3 text-left sm:grid-cols-2">{STARTER_PROMPTS.map((item) => <button key={item.label} type="button" onClick={() => setPrompt(item.label)} className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-rose-200 hover:bg-rose-50/40 hover:shadow-md"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 font-bold text-rose-600 transition group-hover:bg-rose-100">{item.icon}</span><span className="text-sm font-bold text-slate-700">{item.label}</span><span className="ml-auto text-slate-300 transition group-hover:text-rose-500">→</span></button>)}</div></div> : <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">{messages.map((message, index) => <div key={`${message.type}-${index}`} className={`flex items-end gap-3 ${message.type === "student" ? "justify-end" : "justify-start"}`}>{message.type === "buddy" && <BuddyMark small />}<div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm ${message.type === "student" ? "rounded-br-md bg-slate-900 text-white" : "rounded-bl-md border border-slate-200 bg-slate-50 text-slate-700"}`}>{message.text}</div></div>)}</div>}

            <div className="mx-auto mt-12 max-w-3xl border-t border-slate-100 pt-7"><p className="mb-3 text-center text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Chat preview</p><div className="space-y-3">{visibleMessages.map((message, index) => <div key={`preview-${message.type}-${index}`} className={`flex items-end gap-2.5 ${message.type === "student" ? "justify-end" : "justify-start"}`}>{message.type === "buddy" && <BuddyMark small />}<div className={`relative max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-5 ${message.type === "student" ? "rounded-br-md bg-indigo-600 text-white" : "rounded-bl-md border border-slate-200 bg-slate-50 text-slate-700"}`}>{message.text}{message.type === "buddy" && <button type="button" className="ml-3 inline-flex text-slate-400 transition hover:text-rose-600" aria-label="Copy AI response" onClick={() => navigator.clipboard?.writeText(message.text)}>▣</button>}</div></div>)}</div></div>
          </div>

          <form onSubmit={sendMessage} className="absolute inset-x-0 bottom-0 border-t border-slate-200 bg-white/95 p-4 backdrop-blur sm:p-5"><div className="mx-auto flex max-w-4xl items-end gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-2 shadow-inner transition focus-within:border-rose-300 focus-within:ring-4 focus-within:ring-rose-100"><label className="sr-only" htmlFor="study-buddy-prompt">Ask your study buddy</label><textarea id="study-buddy-prompt" value={prompt} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} rows={2} placeholder="Ask anything about your lessons or selected module..." className="min-h-12 flex-1 resize-none bg-transparent px-3 py-2 text-sm leading-6 text-slate-700 outline-none placeholder:text-slate-400" /><button type="submit" disabled={!prompt.trim()} className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-rose-600 px-4 text-sm font-bold text-white shadow-md shadow-rose-600/20 transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40">Send <span aria-hidden="true">↗</span></button></div><p className="mt-2 text-center text-[11px] text-slate-400">Study Buddy UI preview · AI features will be connected later</p></form>
        </div>
      </div>
    </section>
  );
}
