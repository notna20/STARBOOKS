import { useState } from "react";
import SettingsInterface from "../Components/SettingsInterface";
import LogoutButton from "../Components/LogoutButton";
import SystemAdminModules from "../Components/SystemAdminModules";
import SystemAdminSchoolAdmins from "../Components/SystemAdminSchoolAdmins";
import { useAuth } from "../auth/useAuth";

export default function SystemAdminDashboard() {
  const { user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("Manage School Admins");

  const tabs = [
    { id: "Manage School Admins", icon: "🏫", label: "Manage School Admins" },
    { id: "Modules", icon: "📚", label: "Modules" },
  ];

  return (
    <div className="flex h-screen w-screen font-sans bg-gray-50 overflow-hidden">
      {/* Collapsible Sidebar */}
      <div
        className={`flex flex-col bg-slate-900 text-white transition-all duration-300 ease-in-out whitespace-nowrap overflow-hidden ${
          isSidebarOpen ? "w-64" : "w-0"
        }`}
      >
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <img
            src="/src/assets/starbookslogo.svg"
            alt="Starbooks Logo"
            className="w-10 h-10 object-contain bg-white rounded-full p-1"
          />
          <span className="text-xl font-extrabold tracking-widest uppercase bg-gradient-to-r from-rose-400 to-orange-400 bg-clip-text text-transparent">
            Starbooks
          </span>
        </div>
        <nav className="flex flex-col py-4 flex-1 gap-1">
          {tabs.map((tab) => (
            <a
              key={tab.id}
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab(tab.id);
              }}
              className={`flex items-center gap-3 px-5 py-3 transition-colors duration-200 ${
                activeTab === tab.id
                  ? "bg-white/10 text-white font-bold border-l-4 border-rose-500"
                  : "text-slate-300 font-medium border-l-4 border-transparent hover:bg-white/5 hover:text-white"
              }`}
            >
              <span className="text-xl">{tab.icon}</span>
              <span>{tab.label}</span>
            </a>
          ))}

          <div className="mt-auto p-5 flex flex-col gap-3">
            <button
              onClick={() => setActiveTab("Settings")}
              className={`w-full py-2.5 rounded-lg cursor-pointer font-semibold flex items-center justify-center gap-2 transition-colors ${
                activeTab === "Settings"
                  ? "bg-white/20 text-white"
                  : "bg-white/5 hover:bg-white/10 text-white border border-white/10"
              }`}
            >
              <span>⚙️</span> My Settings
            </button>
            <LogoutButton
              className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer font-semibold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-rose-900/20"
            >
              <span>🚪</span> Logout
            </LogoutButton>
          </div>
        </nav>
      </div>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top Navigation Bar */}
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-gray-200 flex items-center justify-between px-6 z-10">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold transition-colors shadow-sm border border-slate-200/50"
          >
            ☰
          </button>

          <div className="flex items-center gap-3">
            {/* DOST badge */}
            <div className="hidden sm:flex items-center gap-2 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full">
              <span className="text-xs font-bold text-indigo-700">🏛️ DOST System Admin</span>
            </div>
            <button className="flex items-center gap-2 bg-transparent border-none cursor-pointer font-bold text-sm text-gray-700 hover:text-rose-600 transition-colors">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-400 to-blue-400 flex items-center justify-center text-white shadow-sm">
                👤
              </div>
              <span className="hidden sm:inline-block">{user?.email}</span>
            </button>
          </div>
        </header>

        {/* Main Dashboard Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50/50">
          {activeTab === "Settings" ? (
            <SettingsInterface />
          ) : activeTab === "Manage School Admins" ? (
            <SystemAdminSchoolAdmins />
          ) : activeTab === "Modules" ? (
            <SystemAdminModules />
          ) : null}
        </main>

        {/* Footer */}
        <footer className="text-center py-4 bg-slate-900 text-slate-400 text-xs font-medium tracking-wide">
          Starbooks prototype Restart 2026
        </footer>
      </div>
    </div>
  );
}

