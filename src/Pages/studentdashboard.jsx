import { useState } from "react";
import { useNavigate } from "react-router-dom";
import QuizzesAssignments from "../Components/QuizzesAssignments";
import StudentLanding from "../Components/StudentLanding";
import SubjectAnnouncements from "../Components/SubjectAnnouncements";
import MessagingInterface from "../Components/MessagingInterface";
import StudyBuddy from "../Components/StudyBuddy";
import ModuleLibrary from "../Components/ModuleLibrary";
import SettingsInterface from "../Components/SettingsInterface";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("Home");
  const [selectedSubject, setSelectedSubject] = useState(null);

  const handleLogout = () => {
    navigate("/");
  };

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
          {[
            { id: "Home", icon: "🏠", label: "Home" },
            { id: "Module Library", icon: "📖", label: "Module Library" },
            { id: "Assignments", icon: "📋", label: "Assignments" },
            { id: "Study Buddy", icon: "✨", label: "Study Buddy" },
            { id: "Messaging", icon: "💬", label: "Messaging" },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <a
                key={tab.id}
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab(tab.id);
                  setSelectedSubject(null);
                }}
                className={`flex items-center gap-3 px-5 py-3 transition-colors duration-200 ${
                  isActive 
                    ? "bg-white/10 text-white font-bold border-l-4 border-rose-500" 
                    : "text-slate-300 font-medium border-l-4 border-transparent hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="text-xl">{tab.icon}</span>
                <span>{tab.label}</span>
              </a>
            );
          })}
          
          <div className="mt-auto p-5 flex flex-col gap-3">
            <button
              onClick={() => setActiveTab("Settings")}
              className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-lg cursor-pointer font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <span>⚙️</span> Settings
            </button>
            <button
              onClick={handleLogout}
              className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer font-semibold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-rose-900/20"
            >
              <span>🚪</span> Logout
            </button>
          </div>
        </nav>
      </div>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top Navigation Bar */}
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-gray-200 flex items-center justify-between px-6 z-10">
          {/* Sidebar Toggle Button */}
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold transition-colors shadow-sm border border-slate-200/50"
          >
            ☰
          </button>

          {/* Search Bar */}
          <div className="flex-1 flex justify-center px-6">
            <div className="relative w-full max-w-md">
              <input 
                type="text" 
                placeholder="Search class sections, modules..." 
                className="w-full pl-10 pr-4 py-2 bg-gray-100/80 border border-gray-200 rounded-full outline-none text-sm focus:ring-2 focus:ring-rose-400 focus:bg-white transition-all shadow-inner" 
              />
              <span className="absolute left-3 top-2.5 text-gray-400 text-sm">🔍</span>
            </div>
          </div>

          {/* Profile */}
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 bg-transparent border-none cursor-pointer font-bold text-sm text-gray-700 hover:text-rose-600 transition-colors">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-rose-400 to-orange-400 flex items-center justify-center text-white shadow-sm">
                👤
              </div>
              <span className="hidden sm:inline-block">example@student.edu</span>
            </button>
          </div>
        </header>

        {/* Main Dashboard Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50/50">
          {selectedSubject ? (
            <SubjectAnnouncements subject={selectedSubject} onBack={() => setSelectedSubject(null)} />
          ) : activeTab === "Assignments" ? (
            <QuizzesAssignments />
          ) : activeTab === "Messaging" ? (
            <MessagingInterface />
          ) : activeTab === "Study Buddy" ? (
            <StudyBuddy />
          ) : activeTab === "Module Library" ? (
            <ModuleLibrary />
          ) : activeTab === "Settings" ? (
            <SettingsInterface />
          ) : activeTab === "Home" ? (
            <StudentLanding onSelectSubject={setSelectedSubject} />
          ) : (
            <div className="p-8">
              <h2 className="text-3xl font-bold text-slate-800 mb-6">Welcome to Starbooks!</h2>
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                <p className="text-gray-600 text-lg leading-relaxed">
                  We're glad to have you here. Use the sidebar menu to navigate through your announcements, learning activities, and course feed. If you need any help finding your way around, feel free to ask the AI guide!
                </p>
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="text-center py-4 bg-slate-900 text-slate-400 text-xs font-medium tracking-wide">
          Starbooks prototype Restart 2026
        </footer>
      </div>
    </div>
  );
}
