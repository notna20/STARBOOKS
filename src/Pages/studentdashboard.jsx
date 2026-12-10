import { useState } from "react";
import QuizzesAssignments from "../Components/QuizzesAssignments";
import StudentLanding from "../Components/StudentLanding";
import StudentClassWorkspace from "../Components/StudentClassWorkspace";
import MessagingInterface from "../Components/MessagingInterface";
import NotificationsInterface from "../Components/NotificationsInterface";
import SettingsInterface from "../Components/SettingsInterface";
import AISTudyBuddy from "../Components/AISTudyBuddy";
import LogoutButton from "../Components/LogoutButton";
import { useAuth } from "../auth/useAuth";
import { useCollaborationBadges } from "../hooks/useCollaborationBadges";
import { fetchStudentClassesRequest } from "../api/studentClasses";
import starbooksLogo from "../assets/STARBOOKS LOGO DOST.png";

const NAVIGATION = [
  { id: "Classes", label: "My Classes", icon: "🏫" },
  { id: "Notifications", icon: "🔔" },
  { id: "Assignments", icon: "📝" },
  { id: "Messages", icon: "💬" },
  { id: "AI Study Buddy", icon: "✨" },
];

export default function StudentDashboard() {
  const { user } = useAuth();
  const badges = useCollaborationBadges();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("Classes");
  const [selectedClass, setSelectedClass] = useState(null);

  async function navigateFromNotification(target) {
    const classId = target?.match(/\/classes\/(\d+)/)?.[1];
    if (!classId) return;
    try {
      const classes = (await fetchStudentClassesRequest()).filter((item) => Number(item.school_id) === Number(user?.schoolId));
      const selected = classes.find((item) => String(item.id) === classId);
      if (selected) {
        setSelectedClass({ ...selected, initialTab: target.includes("/assignments") ? "Assignments" : "Home" });
        setActiveTab("Classes");
      }
    } catch { /* Keep the notifications screen open if the class is no longer available. */ }
  }

  function changeTab(id) { setActiveTab(id); setSelectedClass(null); }

  return <div className="flex h-screen w-screen overflow-hidden bg-[#F0F6FA] font-sans">
    <aside className={`${isSidebarOpen ? "w-64" : "w-0"} flex shrink-0 flex-col overflow-hidden bg-[#0A2540] text-white transition-[width] duration-300`}>
      <div className="flex items-center gap-3 border-b border-white/10 p-5"><img src={starbooksLogo} alt="Starbooks Logo" className="h-10 w-10 rounded-full bg-white object-contain p-1"/><span className="text-xl font-bold uppercase tracking-wider text-white">Starbooks</span></div>
      <nav className="flex flex-1 flex-col gap-1 py-4">{NAVIGATION.map(({ id, label, icon }) => <button key={id} type="button" onClick={() => changeTab(id)} className={`flex items-center gap-3 border-l-4 px-5 py-3.5 text-left transition ${activeTab === id ? "border-[#FACC15] bg-[#0099D8] font-bold text-white" : "border-transparent text-slate-300 hover:bg-white/5 hover:text-white"}`}><span className="text-xl">{icon}</span><span>{label || id}</span>{id === "Notifications" && badges.notifications > 0 && <span className="ml-auto rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-extrabold text-white">{badges.notifications}</span>}{id === "Messages" && badges.messages > 0 && <span className="ml-auto rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-extrabold text-white">{badges.messages}</span>}</button>)}
        <div className="mt-auto space-y-3 p-5"><button type="button" onClick={() => changeTab("Settings")} className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 font-semibold text-white hover:bg-white/10">⚙️ Settings</button><LogoutButton className="w-full rounded-lg bg-[#DC2626] py-2.5 font-semibold text-white shadow-lg shadow-red-900/20 hover:bg-[#B91C1C]">🚪 Logout</LogoutButton></div>
      </nav>
    </aside>
    <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden"><header className="z-10 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 backdrop-blur sm:px-7"><button type="button" onClick={() => setIsSidebarOpen((open) => !open)} aria-label="Toggle sidebar" className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-bold text-slate-700 hover:bg-slate-100">☰</button><div className="flex items-center gap-3"><span className="hidden text-right sm:block"><span className="block text-xs text-slate-500">Signed in as</span><span className="block max-w-56 truncate text-sm font-semibold text-slate-700">{user?.email}</span></span><span className="flex h-9 w-9 items-center justify-center rounded-full bg-linear-to-br from-rose-400 to-orange-400 text-white">👤</span></div></header>
      <main className="flex-1 overflow-y-auto">{activeTab === "Classes" ? selectedClass ? <StudentClassWorkspace key={selectedClass.id} classData={selectedClass} initialTab={selectedClass.initialTab} onBack={() => setSelectedClass(null)}/> : <StudentLanding onSelectSubject={setSelectedClass}/> : activeTab === "AI Study Buddy" ? <AISTudyBuddy/> : activeTab === "Notifications" ? <NotificationsInterface onNavigate={navigateFromNotification}/> : activeTab === "Messages" ? <MessagingInterface user={user}/> : activeTab === "Assignments" ? <QuizzesAssignments/> : activeTab === "Settings" ? <SettingsInterface/> : null}</main>
    </div>
  </div>;
}
