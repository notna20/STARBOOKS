import { useEffect, useState } from "react";
import AssignmentSubmissionList from "./AssignmentSubmissionList";
import ModuleContentModal from "./ModuleContentModal";
import { addStudentCommentRequest, fetchStudentClassRequest } from "../api/studentClasses";
import { fetchClassAssignmentsRequest } from "../api/teacherClasses";
import { getClassTheme } from "../constants/classCardThemes";

const TABS = ["Home", "Modules", "Assignments"];

function ModuleAttachment({ module, onView }) {
  return <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50/70 p-4">
    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-xl shadow-sm">📘</span>
    <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-slate-800">{module.title}</p><p className="mt-1 text-xs text-slate-500">{module.subject || "Learning resource"} · {module.file_type || "MODULE"}</p></div>
    <button type="button" onClick={onView} className="rounded-lg bg-indigo-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-800">View Module</button>
  </div>;
}

export default function StudentClassWorkspace({ classData, onBack, initialTab = "Home" }) {
  const [data, setData] = useState({ class: classData, announcements: [], modules: [] });
  const [tab, setTab] = useState(initialTab);
  const [assignments, setAssignments] = useState([]);
  const [commentDrafts, setCommentDrafts] = useState({});
  const [viewingModule, setViewingModule] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [commenting, setCommenting] = useState(null);

  async function refreshAssignments() {
    const items = await fetchClassAssignmentsRequest(classData.id);
    setAssignments(items.filter((item) => item.status === "published"));
  }

  useEffect(() => {
    let active = true;
    Promise.all([fetchClassAssignmentsRequest(classData.id), fetchStudentClassRequest(classData.id)])
      .then(([items, classResult]) => {
        if (!active) return;
        setAssignments(items.filter((item) => item.status === "published"));
        setData(classResult);
      })
      .catch((err) => active && setError(err.message || "Could not load this class."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [classData.id]);

  async function postComment(postId) {
    const text = commentDrafts[postId]?.trim();
    if (!text || commenting) return;
    setCommenting(postId); setError("");
    try {
      const comments = await addStudentCommentRequest(postId, text);
      setData((current) => ({ ...current, announcements: current.announcements.map((post) => post.id === postId ? { ...post, comments } : post) }));
      setCommentDrafts((current) => ({ ...current, [postId]: "" }));
    } catch (err) { setError(err.message || "Could not post your comment."); }
    finally { setCommenting(null); }
  }

  const className = data.class?.class_name || classData.class_name;

  return <section className="mx-auto max-w-5xl px-5 py-6 sm:px-8 sm:py-8">
    <button type="button" onClick={onBack} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-rose-600">← My classes</button>
    <header className={`relative mb-6 overflow-hidden rounded-2xl px-6 py-7 text-white shadow-lg sm:px-8 ${getClassTheme(data.class?.theme_id || classData.theme_id).gradient}`}><span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-slate-950/10" /><span className="absolute -right-6 -top-12 text-[170px] leading-none text-white/[0.08]">✦</span><div className="relative"><p className="text-xs font-bold uppercase tracking-[0.18em] text-white/75">Classroom workspace</p><h1 className="mt-2 text-2xl font-extrabold drop-shadow-sm sm:text-3xl">{className}</h1><p className="mt-3 text-sm text-white/80">{data.class?.teacher_name ? `Teacher: ${data.class.teacher_name}` : "Your class updates, resources, and assigned work."}</p></div></header>
    {error && <p role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
    <nav aria-label="Classroom tabs" className="mb-6 flex gap-1 border-b border-slate-200">{TABS.map((name) => <button key={name} type="button" onClick={() => setTab(name)} className={`relative px-5 py-3 text-sm font-semibold ${tab === name ? "text-rose-700 after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-rose-500" : "text-slate-500 hover:text-slate-800"}`}>{name}{name === "Home" && data.announcements.length > 0 && <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600">{data.announcements.length}</span>}</button>)}</nav>
    {loading ? <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">Loading class…</div> : tab === "Assignments" ? <AssignmentSubmissionList assignments={assignments} onSubmitted={async () => { await refreshAssignments(); }} /> : tab === "Modules" ? <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><h2 className="text-lg font-extrabold text-slate-900">Class modules</h2><p className="mt-1 text-sm text-slate-500">Learning modules shared by your teacher.</p>{data.modules.length ? <div className="mt-5 grid gap-4 sm:grid-cols-2">{data.modules.map((module) => <article key={module.id} className="rounded-xl border border-slate-200 p-4 shadow-sm"><div className="flex items-start justify-between gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-xl">📘</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase text-slate-600">{module.file_type || "MODULE"}</span></div><p className="mt-4 text-[10px] font-bold uppercase tracking-wider text-indigo-600">{module.subject || "Learning resource"} · {module.grade_level || "All grades"}</p><h3 className="mt-1 line-clamp-2 font-bold text-slate-800">{module.title}</h3><p className="mt-2 truncate text-xs text-slate-500">{module.file_name}</p><button type="button" onClick={() => setViewingModule(module)} className="mt-4 rounded-lg bg-indigo-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-800">View Module</button></article>)}</div> : <p className="mt-5 rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center text-sm text-slate-500">No modules have been shared in this class yet.</p>}</section> : <section className="space-y-4"><div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center"><span className="text-3xl">📣</span><h2 className="mt-3 font-bold text-slate-800">Class feed</h2><p className="mt-1 text-sm text-slate-500">Announcements and assigned modules from your teacher.</p></div>{data.announcements.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-500">No announcements have been posted in this class yet.</div> : data.announcements.map((post) => <article key={post.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><header className="flex items-center gap-3"><span className={`flex h-10 w-10 items-center justify-center rounded-full text-lg ${post.type === "module_assigned" ? "bg-indigo-50" : "bg-rose-50"}`}>{post.type === "module_assigned" ? "📚" : "👤"}</span><div className="min-w-0 flex-1"><h3 className="truncate text-sm font-bold text-slate-800">{post.author?.name || "Teacher"}</h3><p className="text-xs text-slate-500">{post.created_at || "Recently"}</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${post.type === "module_assigned" ? "bg-indigo-50 text-indigo-700" : "bg-rose-50 text-rose-700"}`}>{post.type === "module_assigned" ? "Module assigned" : "Announcement"}</span></header><p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">{post.body_text}</p>{post.module && <ModuleAttachment module={post.module} onView={() => setViewingModule(post.module)} />}<div className="mt-5 space-y-2 border-t border-slate-100 pt-4">{(post.comments || []).map((comment) => <div key={comment.id} className="rounded-lg bg-slate-50 px-3 py-2 text-sm"><span className="font-bold text-slate-700">{comment.user?.name || "Class member"}</span><span className="ml-2 text-slate-600">{comment.comment_text}</span></div>)}<form onSubmit={(event) => { event.preventDefault(); postComment(post.id); }} className="flex gap-2"><input value={commentDrafts[post.id] || ""} onChange={(event) => setCommentDrafts((current) => ({ ...current, [post.id]: event.target.value }))} placeholder="Add a comment..." className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-rose-300 focus:ring-2 focus:ring-rose-100" maxLength={2000} /><button type="submit" disabled={commenting === post.id || !commentDrafts[post.id]?.trim()} className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50">{commenting === post.id ? "Posting…" : "Comment"}</button></form></div></article>)}</section>}
    {viewingModule && <ModuleContentModal module={viewingModule} readOnly onClose={() => setViewingModule(null)} />}
  </section>;
}
