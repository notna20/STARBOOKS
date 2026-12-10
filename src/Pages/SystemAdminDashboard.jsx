import { useState } from "react";
import SettingsInterface from "../Components/SettingsInterface";
import LogoutButton from "../Components/LogoutButton";
import SystemAdminModules from "../Components/SystemAdminModules";
import SystemAdminSchoolAdmins from "../Components/SystemAdminSchoolAdmins";
import SystemAdminOverview from "../Components/SystemAdminOverview";
import { useAuth } from "../auth/useAuth";
import starbooksLogo from "../assets/STARBOOKS LOGO DOST.png";

export default function SystemAdminDashboard() {
  const { user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("Overview");

  const tabs = [
    { id: "Overview", icon: "▦", label: "Overview" },
    { id: "Manage Schools", icon: "🏫", label: "Manage Schools" },
    { id: "Modules", icon: "📚", label: "Modules" },
  ];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F0F6FA] font-sans">
      {/* Collapsible Sidebar */}
      <div
        className={`flex flex-col bg-[#0A2540] text-white transition-all duration-300 ease-in-out whitespace-nowrap overflow-hidden ${
          isSidebarOpen ? "w-64" : "w-0"
        }`}
      >
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <img
            src={starbooksLogo}
            alt="Starbooks Logo"
            className="w-10 h-10 object-contain bg-white rounded-full p-1"
          />
          <span className="text-xl font-bold tracking-wider uppercase text-white">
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
                  ? "bg-[#0099D8] text-white font-bold border-l-4 border-[#FACC15]"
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
                  ? "bg-[#0099D8] text-white border border-[#FACC15]"
                  : "bg-white/5 hover:bg-white/10 text-white border border-white/10"
              }`}
            >
              <span>⚙️</span> Settings
            </button>
            <LogoutButton
              className="w-full py-2.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white rounded-lg cursor-pointer font-semibold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-red-900/20"
            >
              <span>🚪</span> Logout
            </LogoutButton>
          </div>
        </nav>
      </div>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top Navigation Bar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-10">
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
            <button className="flex items-center gap-2 bg-transparent border-none cursor-pointer font-bold text-sm text-slate-700 hover:text-[#007EB5] transition-colors">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-400 to-blue-400 flex items-center justify-center text-white shadow-sm">
                👤
              </div>
              <span className="hidden sm:inline-block">{user?.email}</span>
            </button>
          </div>
        </header>

        {/* Main Dashboard Content */}
        <main className="flex-1 overflow-y-auto bg-[#F0F6FA]">
          {activeTab === "Overview" ? (
            <SystemAdminOverview />
          ) : activeTab === "Settings" ? (
            <SettingsInterface />
          ) : activeTab === "Manage Schools" ? (
            <SystemAdminSchoolAdmins />
          ) : activeTab === "Modules" ? (
            <SystemAdminModules />
          ) : null}
        </main>

        {/* Footer */}
        <footer className="text-center py-4 bg-[#0A2540] text-slate-300 text-xs font-medium tracking-wide">
          Starbooks prototype Restart 2026
        </footer>
      </div>
    </div>
  );
}

