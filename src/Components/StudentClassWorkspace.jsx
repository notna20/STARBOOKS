import { useEffect, useState } from "react";
import AssignmentSubmissionList from "./AssignmentSubmissionList";
import { fetchClassAssignmentsRequest } from "../api/teacherClasses";

const TABS = ["Home", "Modules", "Assignments"];

export default function StudentClassWorkspace({ classData, onBack, initialTab = "Home" }) {
  const [tab, setTab] = useState(initialTab);
  const [assignments, setAssignments] = useState([]);
  const [modules, setModules] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function refresh() {
    const items = await fetchClassAssignmentsRequest(classData.id);
    setAssignments(items.filter((item) => item.status === "published"));
  }

  useEffect(() => {
    let active = true;
    Promise.all([fetchClassAssignmentsRequest(classData.id), fetchClassModules(classData.id)])
      .then(([items, moduleItems]) => { if (active) { setAssignments(items.filter((item) => item.status === "published")); setModules(moduleItems); } })
      .catch((err) => active && setError(err.message || "Could not load this class."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [classData.id]);

  return <section className="mx-auto max-w-5xl px-5 py-6 sm:px-8 sm:py-8">
    <button type="button" onClick={onBack} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-rose-600">← My classes</button>
    <header className="relative mb-6 overflow-hidden rounded-2xl bg-linear-to-br from-slate-900 via-slate-800 to-indigo-950 px-6 py-7 text-white shadow-lg sm:px-8"><p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-300">Classroom workspace</p><h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">{classData.class_name}</h1><p className="mt-3 text-sm text-slate-300">Your class updates, resources, and assigned work.</p></header>
    {error && <p role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
    <nav aria-label="Classroom tabs" className="mb-6 flex gap-1 border-b border-slate-200">{TABS.map((name) => <button key={name} type="button" onClick={() => setTab(name)} className={`relative px-5 py-3 text-sm font-semibold ${tab === name ? "text-rose-700 after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-rose-500" : "text-slate-500 hover:text-slate-800"}`}>{name}</button>)}</nav>
    {loading ? <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">Loading class…</div> : tab === "Assignments" ? <AssignmentSubmissionList assignments={assignments} onSubmitted={async () => { await refresh(); }} /> : tab === "Modules" ? <section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="text-lg font-extrabold text-slate-900">Class modules</h2>{modules.length ? <div className="mt-4 divide-y divide-slate-100">{modules.map((module) => <article key={module.id} className="py-4"><h3 className="font-bold text-slate-800">{module.title}</h3><p className="mt-1 text-sm text-slate-500">{module.subject || "Learning resource"}</p></article>)}</div> : <p className="mt-4 text-sm text-slate-500">No modules have been assigned to this class yet.</p>}</section> : <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="text-lg font-extrabold text-slate-900">Welcome to {classData.class_name}</h2><p className="mt-2 text-sm leading-6 text-slate-600">Open Assignments to view your class work and submit quizzes, or visit Modules to review shared learning resources.</p></section>}
  </section>;
}

async function fetchClassModules(classId) {
  const { request } = await import("../auth/api");
  const data = await request(`/api/student/classes/${classId}/modules`);
  return data.modules ?? [];
}
