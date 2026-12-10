import { useEffect, useMemo, useState } from "react";
import StudentPicker from "./StudentPicker";
import ModuleContentModal from "./ModuleContentModal";
import TeacherGrades from "./TeacherGrades";
import TeacherAssignments from "./TeacherAssignments";
import { ConfirmDeleteModal } from "./ModalDialog";
import {
  addTeacherCommentRequest,
  addTeacherStudentsRequest,
  assignTeacherModuleRequest,
  createTeacherAnnouncementRequest,
  fetchAvailableStudentsRequest,
  fetchTeacherClassRequest,
  fetchTeacherModulesRequest,
  removeTeacherStudentRequest,
  removeTeacherModuleRequest,
} from "../api/teacherClasses";
import { getClassTheme } from "../constants/classCardThemes";

const TABS = ["Home", "Modules", "Assignments", "Students", "Grades"];

function ModuleBulkEditor({ classId, modules, onRemoved, onError }) {
  const [editing, setEditing] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!modules.length) return null;

  function toggle(id) {
    setSelectedIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }

  async function deleteSelected() {
    setDeleting(true);
    try {
      for (const id of selectedIds) await removeTeacherModuleRequest(classId, id);
      onRemoved(selectedIds);
      setSelectedIds([]);
      setConfirming(false);
      setEditing(false);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not remove the selected modules from this class.");
    } finally {
      setDeleting(false);
    }
  }

  return <>
    <button type="button" onClick={() => { setEditing(true); setSelectedIds([]); }} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700">
      <span aria-hidden="true" className="text-base">✎</span> Edit modules
    </button>
    {editing && <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-sm font-extrabold text-indigo-950">Select modules to delete</p><p className="mt-0.5 text-xs text-indigo-700">Only the teacher who owns this class can remove assignments.</p></div>
        <div className="flex items-center gap-2"><button type="button" onClick={() => setSelectedIds(selectedIds.length === modules.length ? [] : modules.map((module) => module.id))} className="rounded-lg px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-white">{selectedIds.length === modules.length ? "Clear all" : "Select all"}</button><button type="button" onClick={() => { setEditing(false); setSelectedIds([]); }} className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-white">Cancel</button><button type="button" disabled={!selectedIds.length} onClick={() => setConfirming(true)} className="rounded-lg bg-[#DC2626] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#B91C1C] disabled:cursor-not-allowed disabled:opacity-50">Delete selected ({selectedIds.length})</button></div>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">{modules.map((module) => <label key={module.id} className="flex cursor-pointer items-center gap-3 rounded-xl border border-indigo-100 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 hover:border-indigo-300"><input type="checkbox" checked={selectedIds.includes(module.id)} onChange={() => toggle(module.id)} className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" /><span className="min-w-0 truncate">{module.title}</span></label>)}</div>
      </div>
    </div>}
    {confirming && <ConfirmDeleteModal title={`Delete ${selectedIds.length} selected module${selectedIds.length === 1 ? "" : "s"}?`} titleId="delete-selected-modules-title" description="The selected modules will be removed from this class and their assignment posts will be removed from the class feed. This action cannot be undone." confirmLabel={`Delete ${selectedIds.length} module${selectedIds.length === 1 ? "" : "s"}`} isDeleting={deleting} onCancel={() => !deleting && setConfirming(false)} onConfirm={deleteSelected} />}
  </>;
}

export default function TeacherClassWorkspace({ classData, onBack, initialTab = "Home" }) {
  const [data, setData] = useState({ class: classData, students: [], announcements: [], modules: [] });
  const [availableStudents, setAvailableStudents] = useState([]);
  const [library, setLibrary] = useState([]);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [announcementText, setAnnouncementText] = useState("");
  const [commentDrafts, setCommentDrafts] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [assigningModuleId, setAssigningModuleId] = useState(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [moduleQuery, setModuleQuery] = useState("");
  const [addStudentsOpen, setAddStudentsOpen] = useState(false);
  const [studentsToAdd, setStudentsToAdd] = useState([]);
  const [addingStudents, setAddingStudents] = useState(false);
  const [removingId, setRemovingId] = useState(null);
  const [viewingModule, setViewingModule] = useState(null);
  const [moduleToRemove, setModuleToRemove] = useState(null);
  const [removingModule, setRemovingModule] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([fetchTeacherClassRequest(classData.id), fetchTeacherModulesRequest(), fetchAvailableStudentsRequest()])
      .then(([classResult, modules, students]) => {
        if (!active) return;
        setData(classResult);
        setLibrary(modules);
        setAvailableStudents(students);
      })
      .catch((err) => active && setError(err instanceof Error ? err.message : "Could not load this class."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [classData.id]);

  const unassignedModules = useMemo(() => {
    const query = moduleQuery.trim().toLowerCase();
    return library.filter((module) => {
      if (data.modules.some((assigned) => String(assigned.id) === String(module.id))) return false;
      if (!query) return true;
      return [module.title, module.subject, module.grade_level, module.file_name]
        .filter(Boolean).some((value) => value.toLowerCase().includes(query));
    });
  }, [data.modules, library, moduleQuery]);

  const studentsNotEnrolled = useMemo(() => availableStudents.filter(
    (student) => !data.students.some((enrolled) => String(enrolled.id) === String(student.id)),
  ), [availableStudents, data.students]);

  async function postAnnouncement(event) {
    event.preventDefault();
    if (!announcementText.trim()) return;
    setPosting(true); setError("");
    try {
      const post = await createTeacherAnnouncementRequest(classData.id, announcementText.trim());
      setData((current) => ({ ...current, announcements: [post, ...current.announcements] }));
      setAnnouncementText("");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not post announcement."); }
    finally { setPosting(false); }
  }

  async function postComment(postId) {
    const text = commentDrafts[postId]?.trim();
    if (!text) return;
    setError("");
    try {
      const comments = await addTeacherCommentRequest(postId, text);
      setData((current) => ({ ...current, announcements: current.announcements.map((post) => post.id === postId ? { ...post, comments } : post) }));
      setCommentDrafts((current) => ({ ...current, [postId]: "" }));
    } catch (err) { setError(err instanceof Error ? err.message : "Could not post comment."); }
  }

  async function assignModule(module) {
    setAssigning(true); setError("");
    setAssigningModuleId(module.id);
    try {
      const result = await assignTeacherModuleRequest(classData.id, module.id);
      setData((current) => ({ ...current, modules: [result.module, ...current.modules], announcements: [result.announcement, ...current.announcements] }));
      setAssignOpen(false);
      setActiveTab("Modules");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not assign this module."); }
    finally { setAssigning(false); setAssigningModuleId(null); }
  }

  async function addStudents() {
    if (!studentsToAdd.length) return;
    setAddingStudents(true); setError("");
    try {
      const students = await addTeacherStudentsRequest(classData.id, studentsToAdd);
      setData((current) => ({ ...current, students }));
      setStudentsToAdd([]);
      setAddStudentsOpen(false);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not add students."); }
    finally { setAddingStudents(false); }
  }

  async function removeStudent(studentId) {
    setRemovingId(studentId); setError("");
    try {
      await removeTeacherStudentRequest(classData.id, studentId);
      setData((current) => ({ ...current, students: current.students.filter((student) => student.id !== studentId) }));
    } catch (err) { setError(err instanceof Error ? err.message : "Could not remove student."); }
    finally { setRemovingId(null); }
  }

  async function removeAssignedModule() {
    if (!moduleToRemove) return;
    setRemovingModule(true);
    setError("");
    try {
      await removeTeacherModuleRequest(classData.id, moduleToRemove.id);
      setData((current) => ({
        ...current,
        modules: current.modules.filter((module) => module.id !== moduleToRemove.id),
        announcements: current.announcements.filter((post) => !(post.type === "module_assigned" && String(post.module_id) === String(moduleToRemove.id))),
      }));
      setModuleToRemove(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove this module from the class.");
      setModuleToRemove(null);
    } finally {
      setRemovingModule(false);
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-5 py-6 sm:px-8 sm:py-8">
      <button onClick={onBack} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-rose-600"><span aria-hidden="true">←</span> All classes</button>
      <div className={`relative mb-6 overflow-hidden rounded-2xl px-6 py-7 text-white shadow-lg sm:px-8 ${getClassTheme(data.class?.theme_id || classData.theme_id).gradient}`}><span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-slate-950/10" /><span className="absolute -right-6 -top-12 text-[170px] leading-none text-white/[0.08]">✦</span><div className="relative"><p className="text-xs font-bold uppercase tracking-[0.18em] text-white/75">Classroom workspace</p><h1 className="mt-2 text-2xl font-extrabold tracking-tight drop-shadow-sm sm:text-3xl">{data.class?.class_name || classData.class_name}</h1><p className="mt-3 text-sm text-white/80">A shared space for class updates and learning resources.</p></div></div>
      {error && <div role="alert" className="mb-5 flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"><span className="font-bold">!</span>{error}<button onClick={() => setError("")} className="ml-auto font-bold text-rose-700" aria-label="Dismiss error">×</button></div>}
      <div className="mb-6 flex gap-1 border-b border-slate-200">{TABS.map((tab) => <button key={tab} onClick={() => setActiveTab(tab)} className={`relative px-5 py-3 text-sm font-semibold transition ${activeTab === tab ? "text-rose-700 after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-rose-500" : "text-slate-500 hover:text-slate-800"}`}>{tab}{tab === "Home" && data.announcements.length > 0 && <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600">{data.announcements.length}</span>}</button>)}</div>
      {activeTab === "Students" && !loading && <div className="mb-4 flex items-center justify-between rounded-xl border border-rose-100 bg-rose-50/60 px-4 py-3"><span className="text-sm font-semibold text-slate-700">Enrolled students</span><span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-rose-700 shadow-sm">{data.students.length}</span></div>}

      {activeTab === "Grades" ? <TeacherGrades classId={classData.id} enrolledStudents={data.students} /> : activeTab === "Assignments" ? <TeacherAssignments classes={[data.class ?? classData]} classId={classData.id} embedded /> : loading ? <div className="space-y-4"><div className="h-28 animate-pulse rounded-2xl bg-white" /><div className="h-48 animate-pulse rounded-2xl bg-white" /></div> : activeTab === "Home" ? <>
        <form onSubmit={postAnnouncement} className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="mb-3 flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-rose-100 to-orange-100 text-lg">📣</span><div><h2 className="font-bold text-slate-800">Share an update</h2><p className="text-xs text-slate-500">Post an announcement for everyone in this class.</p></div></div><textarea value={announcementText} onChange={(event) => setAnnouncementText(event.target.value)} placeholder="What would you like your class to know?" className="min-h-28 w-full resize-y rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-rose-300 focus:bg-white focus:ring-2 focus:ring-rose-100" /><div className="mt-3 flex justify-end"><button disabled={posting || !announcementText.trim()} className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50">{posting ? "Posting…" : "Post announcement"}</button></div></form>
        <div className="space-y-4">{data.announcements.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center"><span className="text-3xl">🗨️</span><h2 className="mt-3 font-bold text-slate-800">Your class feed is ready</h2><p className="mt-1 text-sm text-slate-500">Announcements and assigned modules will show up here.</p></div>}{data.announcements.map((post) => <article key={post.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><header className="flex items-center gap-3"><span className={`flex h-10 w-10 items-center justify-center rounded-full text-lg ${post.type === "module_assigned" ? "bg-indigo-50" : "bg-rose-50"}`}>{post.type === "module_assigned" ? "📚" : "👤"}</span><div className="min-w-0 flex-1"><h3 className="truncate text-sm font-bold text-slate-800">{post.author?.name || "Teacher"}</h3><p className="text-xs text-slate-500">{post.created_at || "Just now"}</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${post.type === "module_assigned" ? "bg-indigo-50 text-indigo-700" : "bg-rose-50 text-rose-700"}`}>{post.type === "module_assigned" ? "Module assigned" : "Announcement"}</span></header><p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">{post.body_text}</p>{post.module && <button onClick={() => setViewingModule(post.module)} className="mt-4 flex w-full items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 text-left transition hover:bg-indigo-50"><span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-xl shadow-sm">📘</span><span className="min-w-0 flex-1"><span className="block text-[10px] font-bold uppercase tracking-wider text-indigo-600">Shared learning module</span><span className="mt-0.5 block truncate text-sm font-bold text-slate-800">{post.module.title}</span></span><span className="text-sm font-semibold text-indigo-700">Open →</span></button>}<div className="mt-5 border-t border-slate-100 pt-4"><p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Replies <span className="ml-1 font-semibold">{post.comments?.length || 0}</span></p><div className="space-y-3">{(post.comments || []).map((comment) => <div key={comment.id} className="flex gap-2.5"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">{(comment.user?.name || comment.user?.email || "S").charAt(0).toUpperCase()}</span><div className="min-w-0 flex-1 rounded-xl bg-slate-50 px-3.5 py-2.5"><div className="flex flex-wrap items-baseline justify-between gap-2"><span className="text-xs font-bold text-slate-700">{comment.user?.name || comment.user?.email || "Student"}</span><span className="text-[10px] text-slate-400">{comment.created_at || ""}</span></div><p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{comment.comment_text}</p></div></div>)}</div><form onSubmit={(event) => { event.preventDefault(); postComment(post.id); }} className="mt-4 flex gap-2"><input value={commentDrafts[post.id] || ""} onChange={(event) => setCommentDrafts((current) => ({ ...current, [post.id]: event.target.value }))} placeholder="Write a reply…" className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-rose-300 focus:ring-2 focus:ring-rose-100" /><button disabled={!commentDrafts[post.id]?.trim()} className="rounded-lg bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50">Reply</button></form></div></article>)}</div>
      </> : activeTab === "Modules" ? <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h2 className="text-lg font-extrabold text-slate-900">Shared modules</h2><p className="mt-1 text-sm text-slate-500">Official resources assigned to this class appear in the feed too.</p></div><div className="flex flex-wrap justify-end gap-2"><ModuleBulkEditor classId={classData.id} modules={data.modules} onRemoved={(removedIds) => { const removed = new Set(removedIds.map((id) => String(id))); setData((current) => ({ ...current, modules: current.modules.filter((module) => !removed.has(String(module.id))), announcements: current.announcements.filter((post) => !(post.type === "module_assigned" && removed.has(String(post.module_id)))) })); }} onError={setError} /><button onClick={() => { setError(""); setModuleQuery(""); setAssignOpen(true); }} className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800">+ Assign Module</button></div></div>{data.modules.length === 0 ? <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-5 py-10 text-center"><span className="text-3xl">📚</span><p className="mt-3 text-sm font-semibold text-slate-700">No modules assigned yet</p><p className="mt-1 text-xs text-slate-500">Choose an official module to share with your students.</p></div> : <div className="grid gap-4 sm:grid-cols-2">{data.modules.map((module) => <article key={module.id} className="rounded-xl border border-slate-200 p-4 transition hover:border-indigo-200 hover:shadow-md"><button onClick={() => setViewingModule(module)} className="group block w-full text-left"><div className="flex items-start justify-between gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-linear-to-br from-indigo-50 to-violet-100 text-xl">📘</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase text-slate-600">{module.file_type || "MODULE"}</span></div><p className="mt-4 text-[10px] font-bold uppercase tracking-wider text-indigo-600">{module.subject || "Learning resource"} · {module.grade_level || "All grades"}</p><h3 className="mt-1 line-clamp-2 font-bold text-slate-800">{module.title}</h3><p className="mt-2 text-xs text-slate-500">{module.file_name || "Official DOST resource"}</p><span className="mt-4 inline-block text-xs font-bold text-indigo-700 group-hover:underline">View module →</span></button><button type="button" disabled={removingModule} onClick={() => setModuleToRemove(module)} className="mt-4 w-full rounded-lg border border-rose-100 px-3 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50">Remove from class</button></article>)}</div>}</section> : <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h2 className="text-lg font-extrabold text-slate-900">Class students</h2><p className="mt-1 text-sm text-slate-500">Manage who can see posts and shared learning modules.</p></div><button onClick={() => { setError(""); setStudentsToAdd([]); setAddStudentsOpen(true); }} className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-800">+ Add Students</button></div>{data.students.length === 0 ? <p className="rounded-xl border border-dashed border-slate-200 px-5 py-10 text-center text-sm text-slate-500">No students are enrolled in this class yet.</p> : <div className="divide-y divide-slate-100">{data.students.map((student) => <div key={student.id} className="flex items-center gap-3 py-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-rose-100 to-orange-100 font-bold text-rose-700">{(student.name || student.email || "S").charAt(0).toUpperCase()}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-800">{student.name || student.email}</p><p className="truncate text-xs text-slate-500">{student.email}</p></div><button disabled={removingId === student.id} onClick={() => removeStudent(student.id)} className="rounded-lg px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50">{removingId === student.id ? "Removing…" : "Remove"}</button></div>)}</div>}</section>}

      {assignOpen && <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm" onMouseDown={(event) => event.target === event.currentTarget && !assigning && setAssignOpen(false)}><div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"><div className="flex items-start justify-between border-b border-slate-100 px-6 py-5"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">Official DOST library</p><h2 className="mt-1 text-xl font-extrabold text-slate-900">Assign a module</h2><p className="mt-1 text-sm text-slate-500">Selecting a module shares it with the class and posts it to Feed.</p></div><button onClick={() => setAssignOpen(false)} disabled={assigning} aria-label="Close" className="rounded-lg px-2.5 py-1 text-xl text-slate-400 hover:bg-slate-100">×</button></div><div className="overflow-y-auto p-5">{error && <p role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}<div className="relative mb-4"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">⌕</span><input value={moduleQuery} onChange={(event) => setModuleQuery(event.target.value)} placeholder="Search title, subject, grade, or file" className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" /></div>{unassignedModules.length === 0 ? <p className="rounded-xl bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">{library.length === 0 ? "No published modules are available. Try refreshing the library." : "No unassigned modules match your search."}</p> : <div className="grid gap-3 sm:grid-cols-2">{unassignedModules.map((module) => <button key={module.id} disabled={assigning} onClick={() => assignModule(module)} className="rounded-xl border border-slate-200 p-4 text-left transition hover:border-indigo-300 hover:bg-indigo-50/40 disabled:opacity-60"><div className="flex items-center justify-between"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-lg">📘</span><span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase text-slate-600">{module.file_type || "MODULE"}</span></div><p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-indigo-600">{module.subject || "Learning resource"} · {module.grade_level || "All grades"}</p><h3 className="mt-1 line-clamp-2 text-sm font-bold text-slate-800">{module.title}</h3><p className="mt-2 truncate text-xs text-slate-500">{module.file_name}</p><span className="mt-3 inline-block text-xs font-bold text-indigo-700">{assigningModuleId === module.id ? "Assigning…" : "Assign to class →"}</span></button>)}</div>}</div><div className="flex justify-end border-t border-slate-100 bg-slate-50/70 px-6 py-4"><button disabled={assigning} onClick={() => setAssignOpen(false)} className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Close</button></div></div></div>}

      {addStudentsOpen && <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm" onMouseDown={(event) => event.target === event.currentTarget && !addingStudents && setAddStudentsOpen(false)}><div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"><div className="border-b border-slate-100 px-6 py-5"><p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-600">Class roster</p><h2 className="mt-1 text-xl font-extrabold text-slate-900">Add students</h2><p className="mt-1 text-sm text-slate-500">Find students by name or email and select who to enroll.</p></div><div className="overflow-y-auto p-5">{error && <p role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}<StudentPicker students={studentsNotEnrolled} selectedIds={studentsToAdd} onChange={setStudentsToAdd} emptyMessage="No available students match your search." /></div><div className="flex justify-between border-t border-slate-100 bg-slate-50/70 px-6 py-4"><button onClick={() => setAddStudentsOpen(false)} disabled={addingStudents} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-white">Cancel</button><button onClick={addStudents} disabled={addingStudents || studentsToAdd.length === 0} className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-50">{addingStudents ? "Adding…" : `Add ${studentsToAdd.length || ""} student${studentsToAdd.length === 1 ? "" : "s"}`}</button></div></div></div>}
      {moduleToRemove && <ConfirmDeleteModal title="Remove assigned module?" titleId="remove-assigned-module-title" description={`“${moduleToRemove.title}” will be removed from this class and its module assignment post will be removed from the class feed.`} confirmLabel="Remove module" isDeleting={removingModule} onCancel={() => !removingModule && setModuleToRemove(null)} onConfirm={removeAssignedModule} />}
      {viewingModule && <ModuleContentModal module={viewingModule} onClose={() => setViewingModule(null)} />}
    </section>
  );
}
