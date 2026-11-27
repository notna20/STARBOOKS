import { useEffect, useState } from "react";
import SettingsInterface from "../Components/SettingsInterface";
import TeacherClassWorkspace from "../Components/TeacherClassWorkspace";
import TeacherAssignments from "../Components/TeacherAssignments";
import SchoolAdminModuleLibrary from "../Components/SchoolAdminModuleLibrary";
import StudentPicker from "../Components/StudentPicker";
import LogoutButton from "../Components/LogoutButton";
import { useAuth } from "../auth/useAuth";
import {
  createTeacherClassRequest,
  fetchAvailableStudentsRequest,
  fetchTeacherClassesRequest,
  fetchTeacherModulesRequest,
} from "../api/teacherClasses";

const TABS = [
  { id: "Classes", icon: "🏫" },
  { id: "Module Library", icon: "📚" },
  { id: "Assignments", icon: "📋" },
  { id: "Manage Student Progress", icon: "📊" },
  { id: "Messages", icon: "💬" },
];

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("Classes");
  const [selectedClass, setSelectedClass] = useState(null);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [className, setClassName] = useState("");
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([fetchTeacherClassesRequest(), fetchAvailableStudentsRequest()])
      .then(([loadedClasses, loadedStudents]) => {
        if (!active) return;
        setClasses(loadedClasses);
        setStudents(loadedStudents);
      })
      .catch((err) => active && setError(err instanceof Error ? err.message : "Could not load classes."))
      .finally(() => active && setIsLoading(false));
    return () => { active = false; };
  }, []);

  async function createClass(event) {
    event.preventDefault();
    if (!className.trim()) return;
    setError("");
    setIsSaving(true);
    try {
      const created = await createTeacherClassRequest(className.trim(), selectedStudents);
      setClasses((current) => [created, ...current]);
      setClassName("");
      setSelectedStudents([]);
      setIsCreateOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the class.");
    } finally {
      setIsSaving(false);
    }
  }

  function changeTab(id) {
    setActiveTab(id);
    setSelectedClass(null);
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 font-sans text-slate-900">
      <aside className={`${sidebarOpen ? "w-64" : "w-0"} flex shrink-0 flex-col overflow-hidden bg-slate-900 text-white transition-[width] duration-300`}>
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
          <img src="/src/assets/starbookslogo.svg" alt="Starbooks Logo" className="h-10 w-10 rounded-full bg-white object-contain p-1" />
          <span className="text-xl font-extrabold uppercase tracking-[0.18em] text-rose-400">Starbooks</span>
        </div>
        <nav className="flex flex-1 flex-col gap-1 py-4">
          {TABS.map(({ id, icon }) => (
            <button key={id} onClick={() => changeTab(id)} className={`flex items-center gap-3 border-l-4 px-5 py-3.5 text-left transition ${activeTab === id ? "border-rose-500 bg-white/10 font-bold text-white" : "border-transparent text-slate-300 hover:bg-white/5 hover:text-white"}`}>
              <span className="text-xl">{icon}</span><span>{id}</span>
            </button>
          ))}
          <div className="mt-auto space-y-3 p-5">
            <button onClick={() => changeTab("Settings")} className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 font-semibold text-white hover:bg-white/10">⚙️ Settings</button>
            <LogoutButton className="w-full rounded-lg bg-rose-600 py-2.5 font-semibold text-white shadow-lg shadow-rose-950/20 hover:bg-rose-700">🚪 Logout</LogoutButton>
          </div>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="z-10 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur sm:px-7">
          <button onClick={() => setSidebarOpen((open) => !open)} aria-label="Toggle sidebar" className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-bold text-slate-700 hover:bg-slate-100">☰</button>
          <div className="flex items-center gap-3"><span className="hidden text-right sm:block"><span className="block text-xs text-slate-500">Signed in as</span><span className="block max-w-56 truncate text-sm font-semibold text-slate-700">{user?.email}</span></span><span className="flex h-9 w-9 items-center justify-center rounded-full bg-linear-to-br from-rose-400 to-orange-400 text-white shadow-sm">👤</span></div>
        </header>

        <main className="flex-1 overflow-y-auto">
          {activeTab === "Settings" ? <SettingsInterface /> : activeTab === "Classes" ? (
            selectedClass ? <TeacherClassWorkspace classData={selectedClass} onBack={() => setSelectedClass(null)} /> : (
              <section className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
                <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div><p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-rose-600">Your teaching space</p><h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Classes</h1><p className="mt-2 text-sm text-slate-500">Keep your classroom posts, learning modules, and students together.</p></div>
                  <button onClick={() => { setError(""); setIsCreateOpen(true); }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-slate-800"> <span className="text-lg leading-none">+</span> Create Class</button>
                </div>
                {error && <div role="alert" className="mb-5 flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"><span className="font-bold">!</span>{error}</div>}
                {isLoading ? <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((item) => <div key={item} className="h-48 animate-pulse rounded-2xl bg-white shadow-sm" />)}</div> : classes.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm"><span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-2xl">🏫</span><h2 className="text-lg font-bold text-slate-800">No classes yet</h2><p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">Create a class to start sharing announcements and official learning modules with your students.</p><button onClick={() => setIsCreateOpen(true)} className="mt-5 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700">Create your first class</button></div>
                ) : <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{classes.map((item, index) => <button key={item.id} onClick={() => setSelectedClass(item)} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-rose-200 hover:shadow-xl hover:shadow-slate-900/5"><div className={`relative overflow-hidden p-6 text-white ${index % 3 === 1 ? "bg-linear-to-br from-indigo-700 to-slate-900" : index % 3 === 2 ? "bg-linear-to-br from-orange-500 to-rose-600" : "bg-linear-to-br from-rose-600 to-orange-400"}`}><span className="absolute -right-4 -top-10 text-8xl opacity-[0.12]">✦</span><span className="relative text-xs font-bold uppercase tracking-[0.16em] text-white/75">Classroom</span><h2 className="relative mt-3 line-clamp-2 text-2xl font-extrabold">{item.class_name}</h2><p className="relative mt-3 text-sm font-medium text-white/80">{item.students_count ?? 0} {item.students_count === 1 ? "student" : "students"}</p></div><div className="flex items-center justify-between px-5 py-4"><span className="text-xs font-medium text-slate-500">{item.modules_count ?? 0} modules · {item.announcements_count ?? 0} posts</span><span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-slate-500 transition group-hover:bg-rose-50 group-hover:text-rose-600">→</span></div></button>)}</div>}
              </section>
            )
          ) : activeTab === "Module Library" ? <SchoolAdminModuleLibrary fetchModules={fetchTeacherModulesRequest} /> : activeTab === "Assignments" ? <TeacherAssignments /> : (
            <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8"><div className="rounded-2xl border border-slate-200 bg-white p-10 text-center"><span className="text-3xl">{activeTab === "Messages" ? "💬" : "📊"}</span><h1 className="mt-3 text-xl font-bold text-slate-800">{activeTab}</h1><p className="mt-2 text-sm text-slate-500">This area will appear here as classroom data becomes available.</p></div></div>
          )}
        </main>
      </div>

      {isCreateOpen && <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm" onMouseDown={(event) => event.target === event.currentTarget && !isSaving && setIsCreateOpen(false)}><form onSubmit={createClass} className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"><div className="flex items-start justify-between border-b border-slate-100 px-6 py-5"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-600">New classroom</p><h2 className="mt-1 text-xl font-extrabold text-slate-900">Create a class</h2></div><button type="button" aria-label="Close" onClick={() => setIsCreateOpen(false)} className="rounded-lg px-2.5 py-1 text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700">×</button></div><div className="space-y-5 overflow-y-auto px-6 py-5">{error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}<div><label htmlFor="class-name" className="mb-1.5 block text-sm font-semibold text-slate-700">Class name</label><input id="class-name" autoFocus value={className} onChange={(event) => setClassName(event.target.value)} placeholder="e.g. Grade 10 - AB123" className="w-full rounded-lg border border-slate-200 px-3.5 py-3 text-sm outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-100" required maxLength={255} /></div><div><div className="mb-2"><h3 className="text-sm font-semibold text-slate-700">Add students <span className="font-normal text-slate-400">(optional)</span></h3><p className="mt-1 text-xs text-slate-500">Search by student name or email, then select one or more.</p></div><StudentPicker students={students} selectedIds={selectedStudents} onChange={setSelectedStudents} /></div></div><div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4"><button type="button" disabled={isSaving} onClick={() => setIsCreateOpen(false)} className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button><button disabled={isSaving || !className.trim()} className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50">{isSaving ? "Creating…" : "Create Class"}</button></div></form></div>}
    </div>
  );
}
