import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGear } from "@fortawesome/free-solid-svg-icons";
import SettingsInterface from "../Components/SettingsInterface";
import TeacherClassWorkspace from "../Components/TeacherClassWorkspace";
import TeacherAssignments from "../Components/TeacherAssignments";
import NotificationsInterface from "../Components/NotificationsInterface";
import MessagingInterface from "../Components/MessagingInterface";
import AISTudyBuddy from "../Components/AISTudyBuddy";
import SchoolAdminModuleLibrary from "../Components/SchoolAdminModuleLibrary";
import StudentPicker from "../Components/StudentPicker";
import ClassThemePicker from "../Components/ClassThemePicker";
import { ConfirmDeleteModal, ModalDialog } from "../Components/ModalDialog";
import LogoutButton from "../Components/LogoutButton";
import { useAuth } from "../auth/useAuth";
import { useCollaborationBadges } from "../hooks/useCollaborationBadges";
import starbooksLogo from "../assets/STARBOOKS LOGO DOST.png";
import { DEFAULT_CLASS_THEME_ID, getClassTheme } from "../constants/classCardThemes";
import { fetchTeacherClassRequest } from "../api/teacherClasses";
import {
  createTeacherClassRequest,
  deleteTeacherClassRequest,
  fetchAvailableStudentsRequest,
  fetchTeacherClassesRequest,
  fetchTeacherModulesRequest,
  updateTeacherClassRequest,
} from "../api/teacherClasses";

const byPrefixAndName = { far: { gear: faGear } };

const TABS = [
  { id: "Study Buddy", icon: "💡" },
  { id: "Notifications", icon: "🔔" },
  { id: "Classes", icon: "🏫" },
  { id: "Module Library", icon: "📚" },
  { id: "Assignments", icon: "📋" },
  { id: "Messages", icon: "💬" },
];

export default function TeacherDashboard() {
  const { user } = useAuth();
  const badges = useCollaborationBadges();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("Classes");
  const [selectedClass, setSelectedClass] = useState(null);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [className, setClassName] = useState("");
  const [newThemeId, setNewThemeId] = useState(DEFAULT_CLASS_THEME_ID);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [editClassName, setEditClassName] = useState("");
  const [editThemeId, setEditThemeId] = useState(DEFAULT_CLASS_THEME_ID);
  const [deletingClass, setDeletingClass] = useState(null);
  const [classMenuOpen, setClassMenuOpen] = useState(null);
  const [isManagingClass, setIsManagingClass] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([fetchTeacherClassesRequest(), fetchAvailableStudentsRequest()])
      .then(([loadedClasses, loadedStudents]) => {
        if (!active) return;
        setClasses(loadedClasses.filter((item) => Number(item.school_id) === Number(user?.schoolId)));
        setStudents(loadedStudents.filter((item) => Number(item.school_id) === Number(user?.schoolId)));
      })
      .catch((err) => active && setError(err instanceof Error ? err.message : "Could not load classes."))
      .finally(() => active && setIsLoading(false));
    return () => { active = false; };
  }, [user?.schoolId]);

  async function createClass(event) {
    event.preventDefault();
    if (!className.trim()) return;
    setError("");
    setIsSaving(true);
    try {
      const created = await createTeacherClassRequest(className.trim(), selectedStudents, newThemeId);
      setClasses((current) => [created, ...current]);
      setClassName("");
      setNewThemeId(DEFAULT_CLASS_THEME_ID);
      setSelectedStudents([]);
      setIsCreateOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the class.");
    } finally {
      setIsSaving(false);
    }
  }

  function openCreateClassModal() {
    setError("");
    setClassName("");
    setSelectedStudents([]);
    setNewThemeId(DEFAULT_CLASS_THEME_ID);
    setIsCreateOpen(true);
  }

  function openEditClass(item) {
    setError("");
    setEditClassName(item.class_name);
    setEditThemeId(getClassTheme(item.theme_id).id);
    setEditingClass(item);
  }

  async function saveClassName(event) {
    event.preventDefault();
    const name = editClassName.trim();
    if (!name || !editingClass) return;
    setError("");
    setIsManagingClass(true);
    try {
      const updated = await updateTeacherClassRequest(editingClass.id, name, editThemeId);
      setClasses((current) => current.map((item) => item.id === updated.id ? updated : item));
      setEditingClass(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the class.");
    } finally {
      setIsManagingClass(false);
    }
  }

  async function deleteClass() {
    if (!deletingClass) return;
    setError("");
    setIsManagingClass(true);
    try {
      await deleteTeacherClassRequest(deletingClass.id);
      setClasses((current) => current.filter((item) => item.id !== deletingClass.id));
      setDeletingClass(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the class.");
      setDeletingClass(null);
    } finally {
      setIsManagingClass(false);
    }
  }

  function changeTab(id) {
    setActiveTab(id);
    setSelectedClass(null);
  }

  async function navigateFromNotification(target) {
    const classId = target?.match(/\/classes\/(\d+)/)?.[1];
    if (!classId) return;
    let classItem = classes.find((item) => String(item.id) === classId);
    if (!classItem) {
      try { classItem = (await fetchTeacherClassRequest(classId)).class; }
      catch { return; }
    }
    setSelectedClass({ ...classItem, initialTab: target.includes("/grades") ? "Grades" : target.includes("/assignments") ? "Assignments" : "Home" });
    setActiveTab("Classes");
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F0F6FA] font-sans text-slate-900">
      <aside className={`${sidebarOpen ? "w-64" : "w-0"} flex shrink-0 flex-col overflow-hidden bg-[#0A2540] text-white transition-[width] duration-300`}>
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
          <img src={starbooksLogo} alt="Starbooks Logo" className="h-10 w-10 rounded-full bg-white object-contain p-1" />
          <span className="text-xl font-bold uppercase tracking-wider text-white">Starbooks</span>
        </div>
        <nav className="flex flex-1 flex-col gap-1 py-4">
          {[...TABS].sort((a, b) => ["Classes", "Notifications", "Module Library", "Assignments", "Messages", "Study Buddy"].indexOf(a.id) - ["Classes", "Notifications", "Module Library", "Assignments", "Messages", "Study Buddy"].indexOf(b.id)).map(({ id, icon }) => (
            <button key={id} onClick={() => changeTab(id)} className={`flex items-center gap-3 border-l-4 px-5 py-3.5 text-left transition ${activeTab === id ? "border-[#FACC15] bg-[#0099D8] font-bold text-white" : "border-transparent text-slate-300 hover:bg-white/5 hover:text-white"}`}>
              <span className="text-xl">{icon}</span><span>{id}</span>{id === "Notifications" && badges.notifications > 0 && <span className="ml-auto rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-extrabold text-white">{badges.notifications}</span>}{id === "Messages" && badges.messages > 0 && <span className="ml-auto rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-extrabold text-white">{badges.messages}</span>}
            </button>
          ))}
          <div className="mt-auto space-y-3 p-5">
            <button onClick={() => changeTab("Settings")} className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 font-semibold text-white hover:bg-white/10">⚙️ Settings</button>
            <LogoutButton className="w-full rounded-lg bg-[#DC2626] py-2.5 font-semibold text-white shadow-lg shadow-red-900/20 hover:bg-[#B91C1C]">🚪 Logout</LogoutButton>
          </div>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="z-10 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 backdrop-blur sm:px-7">
          <button onClick={() => setSidebarOpen((open) => !open)} aria-label="Toggle sidebar" className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-bold text-slate-700 hover:bg-slate-100">☰</button>
          <div className="flex items-center gap-3"><span className="hidden text-right sm:block"><span className="block text-xs text-slate-500">Signed in as</span><span className="block max-w-56 truncate text-sm font-semibold text-slate-700">{user?.email}</span></span><span className="flex h-9 w-9 items-center justify-center rounded-full bg-linear-to-br from-rose-400 to-orange-400 text-white shadow-sm">👤</span></div>
        </header>

        <main className="flex-1 overflow-y-auto">
          {activeTab === "Settings" ? <SettingsInterface /> : activeTab === "Classes" ? (
            selectedClass ? <TeacherClassWorkspace classData={selectedClass} initialTab={selectedClass.initialTab} onBack={() => setSelectedClass(null)} /> : (
              <section className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
                <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div><p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-rose-600">Your teaching space</p><h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Classes</h1><p className="mt-2 text-sm text-slate-500">Keep your classroom posts, learning modules, and students together.</p></div>
                  <button onClick={openCreateClassModal} className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-slate-800"> <span className="text-lg leading-none">+</span> Create Class</button>
                </div>
                {error && <div role="alert" className="mb-5 flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"><span className="font-bold">!</span>{error}</div>}
                {isLoading ? <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((item) => <div key={item} className="h-48 animate-pulse rounded-2xl bg-white shadow-sm" />)}</div> : classes.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm"><span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-2xl">🏫</span><h2 className="text-lg font-bold text-slate-800">No classes found</h2><p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">Create a class to start sharing announcements and official learning modules with your students.</p><button onClick={openCreateClassModal} className="mt-5 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700">Create your first class</button></div>
                ) : <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{classes.map((item) => <article key={item.id} className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-rose-200 hover:shadow-xl hover:shadow-slate-900/5"><button onClick={() => setSelectedClass(item)} className="block w-full text-left"><div className={`relative overflow-hidden px-6 pb-6 pt-16 text-white ${getClassTheme(item.theme_id).gradient}`}><span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-slate-950/10" /><span className="absolute -right-4 -top-10 text-8xl opacity-[0.12]">✦</span><span className="relative text-xs font-bold uppercase tracking-[0.16em] text-white/75">Classroom</span><h2 className="relative mt-3 line-clamp-2 text-2xl font-extrabold drop-shadow-sm">{item.class_name}</h2><p className="relative mt-3 text-sm font-medium text-white/80">{item.students_count ?? 0} {item.students_count === 1 ? "student" : "students"}</p></div><div className="flex items-center justify-between px-5 py-4"><span className="text-xs font-medium text-slate-500">{item.modules_count ?? 0} modules · {item.announcements_count ?? 0} posts</span><span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-slate-500 transition group-hover:bg-rose-50 group-hover:text-rose-600">→</span></div></button><div className="absolute right-4 top-4 z-20"><button type="button" aria-label={`Class settings for ${item.class_name}`} aria-haspopup="menu" aria-expanded={classMenuOpen === item.id} onClick={() => setClassMenuOpen((current) => current === item.id ? null : item.id)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/30 bg-slate-950/30 text-white shadow-sm backdrop-blur transition hover:bg-slate-950/45 focus:outline-none focus:ring-2 focus:ring-white" title="Class settings"><FontAwesomeIcon icon={byPrefixAndName.far['gear']} aria-hidden="true" className="h-5 w-5" /></button>{classMenuOpen === item.id && <div role="menu" aria-label={`${item.class_name} settings`} className="absolute right-0 top-11 w-40 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 text-sm shadow-xl"><button role="menuitem" onClick={() => { setClassMenuOpen(null); openEditClass(item); }} className="block w-full px-4 py-2.5 text-left font-medium text-slate-700 hover:bg-slate-50">Edit class</button><button role="menuitem" onClick={() => { setClassMenuOpen(null); setError(""); setDeletingClass(item); }} className="block w-full px-4 py-2.5 text-left font-medium text-rose-600 hover:bg-rose-50">Delete class</button></div>}</div></article>)}</div>}
              </section>
            )
          ) : activeTab === "Notifications" ? <NotificationsInterface onNavigate={navigateFromNotification} /> : activeTab === "Messages" ? <MessagingInterface user={user} /> : activeTab === "Study Buddy" ? <AISTudyBuddy /> : activeTab === "Module Library" ? <SchoolAdminModuleLibrary fetchModules={fetchTeacherModulesRequest} /> : activeTab === "Assignments" ? <TeacherAssignments classes={classes} /> : (
            <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8"><div className="rounded-2xl border border-slate-200 bg-white p-10 text-center"><span className="text-3xl">{activeTab === "Messages" ? "💬" : "📊"}</span><h1 className="mt-3 text-xl font-bold text-slate-800">{activeTab}</h1><p className="mt-2 text-sm text-slate-500">This area will appear here as classroom data becomes available.</p></div></div>
          )}
        </main>
      </div>

      {isCreateOpen && <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm" onMouseDown={(event) => event.target === event.currentTarget && !isSaving && setIsCreateOpen(false)}><form onSubmit={createClass} className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"><div className="flex items-start justify-between border-b border-slate-100 px-6 py-5"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-600">New classroom</p><h2 className="mt-1 text-xl font-extrabold text-slate-900">Create a class</h2></div><button type="button" aria-label="Close" onClick={() => setIsCreateOpen(false)} className="rounded-lg px-2.5 py-1 text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700">×</button></div><div className="space-y-5 overflow-y-auto px-6 py-5">{error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}<div><label htmlFor="class-name" className="mb-1.5 block text-sm font-semibold text-slate-700">Class name</label><input id="class-name" autoFocus value={className} onChange={(event) => setClassName(event.target.value)} placeholder="e.g. Grade 10 - AB123" className="w-full rounded-lg border border-slate-200 px-3.5 py-3 text-sm outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-100" required maxLength={255} /></div><ClassThemePicker themeId={newThemeId} onChange={setNewThemeId} title={className} /><div><div className="mb-2"><h3 className="text-sm font-semibold text-slate-700">Add students <span className="font-normal text-slate-400">(optional)</span></h3><p className="mt-1 text-xs text-slate-500">Search by student name or email, then select one or more.</p></div><StudentPicker students={students} selectedIds={selectedStudents} onChange={setSelectedStudents} /></div></div><div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4"><button type="button" disabled={isSaving} onClick={() => setIsCreateOpen(false)} className="rounded-lg border border-slate-200 bg-gray-100 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-gray-200">Cancel</button><button disabled={isSaving || !className.trim()} className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50">{isSaving ? "Creating…" : "Create Class"}</button></div></form></div>}

      {editingClass && <ModalDialog title="Edit class" titleId="edit-class-title" subtitle="Update the class name and card color shown to you and your students." onClose={() => !isManagingClass && setEditingClass(null)} disabled={isManagingClass} maxWidthClass="max-w-md"><form onSubmit={saveClassName}><div className="space-y-2 p-6"><label htmlFor="edit-class-name" className="block text-sm font-semibold text-slate-700">Class name</label><input id="edit-class-name" autoFocus value={editClassName} onChange={(event) => setEditClassName(event.target.value)} maxLength={255} required className="w-full rounded-lg border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />{error && <p role="alert" className="text-sm text-rose-700">{error}</p>}</div><div className="px-6 pb-5"><ClassThemePicker themeId={editThemeId} onChange={setEditThemeId} title={editClassName} /></div><div className="flex justify-end gap-3 border-t border-gray-100 bg-gray-50/50 px-6 py-4"><button type="button" disabled={isManagingClass} onClick={() => setEditingClass(null)} className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button><button disabled={isManagingClass || !editClassName.trim()} className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-50">{isManagingClass ? "Saving…" : "Save"}</button></div></form></ModalDialog>}

      {deletingClass && <ConfirmDeleteModal title={`Delete “${deletingClass.class_name}”?`} titleId="delete-class-title" description="This permanently removes the class, its student roster, assigned modules, announcements, and comments." confirmLabel="Delete class" isDeleting={isManagingClass} onCancel={() => !isManagingClass && setDeletingClass(null)} onConfirm={deleteClass} />}
    </div>
  );
}
