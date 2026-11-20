import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SettingsInterface from "../Components/SettingsInterface";
import TeacherClassWorkspace from "../Components/TeacherClassWorkspace";
import TeacherAssignments from "../Components/TeacherAssignments";
import ModuleLibrary from "../Components/ModuleLibrary";

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("My Classes");
  const [selectedClass, setSelectedClass] = useState(null);

  const handleLogout = () => {
    navigate("/");
  };

  const tabs = [
    { id: "My Classes", icon: "🏫", label: "My Classes" },
    { id: "Module Library", icon: "📚", label: "Module Library" },
    { id: "Assignments", icon: "📋", label: "Assignments" },
    { id: "Manage Student Progress", icon: "📊", label: "Student Progress" },
    { id: "Messages", icon: "💬", label: "Messages" },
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
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold transition-colors shadow-sm border border-slate-200/50"
          >
            ☰
          </button>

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

          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 bg-transparent border-none cursor-pointer font-bold text-sm text-gray-700 hover:text-rose-600 transition-colors">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-rose-400 to-orange-400 flex items-center justify-center text-white shadow-sm">
                👤
              </div>
              <span className="hidden sm:inline-block">teacher@school.edu</span>
            </button>
          </div>
        </header>

        {/* Main Dashboard Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50/50">
          {activeTab === "Settings" ? (
            <SettingsInterface />
          ) : activeTab === "My Classes" ? (
            selectedClass ? (
              <TeacherClassWorkspace 
                classData={selectedClass} 
                onBack={() => setSelectedClass(null)} 
              />
            ) : (
            <div className="p-8 max-w-6xl mx-auto">
              <h2 className="text-3xl font-bold text-slate-800 mb-8">My Classes</h2>
              
              <div className="mb-10">
                <h3 className="text-xl font-bold text-gray-700 mb-4 flex items-center gap-2">
                  <span className="text-rose-500">🛡️</span> Advisory Classes (Homeroom)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                    <div className="bg-gradient-to-r from-rose-500 to-orange-400 p-6 text-white">
                      <h4 className="text-2xl font-extrabold mb-1">Grade 10 - AB123</h4>
                      <p className="text-white/80 font-medium text-sm">34 Students</p>
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <p className="text-sm text-gray-600 mb-6">You are the primary homeroom advisor for this section. Manage overall announcements and roster here.</p>
                      <div className="flex flex-col gap-2">
                        <button onClick={() => setSelectedClass({ name: "Grade 10 - AB123", type: "Homeroom", students: 34, isAdvisory: true })} className="w-full bg-slate-900 text-white font-bold py-2 rounded-lg hover:bg-slate-800 transition-colors">
                          Add Announcement
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-gray-700 mb-4 flex items-center gap-2">
                  <span className="text-indigo-500">📚</span> Subject Classes
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                    <div className="bg-slate-800 p-6 text-white">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="text-2xl font-extrabold">Grade 8 - CD456</h4>
                        <span className="bg-indigo-500 text-white text-xs font-bold px-2 py-1 rounded">Science</span>
                      </div>
                      <p className="text-slate-400 font-medium text-sm">28 Students</p>
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <p className="text-sm text-gray-600 mb-6">Manage learning modules, assignments, and announcements for this specific subject class.</p>
                      <div className="flex flex-col gap-2">
                        <button onClick={() => setSelectedClass({ name: "Grade 8 - CD456", type: "Subject: Science", students: 28, isAdvisory: false })} className="w-full bg-slate-900 text-white font-bold py-2 rounded-lg hover:bg-slate-800 transition-colors">
                          Open Class Workspace
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                    <div className="bg-slate-800 p-6 text-white">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="text-2xl font-extrabold">Grade 7 - EF789</h4>
                        <span className="bg-indigo-500 text-white text-xs font-bold px-2 py-1 rounded">Science</span>
                      </div>
                      <p className="text-slate-400 font-medium text-sm">31 Students</p>
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <p className="text-sm text-gray-600 mb-6">Manage learning modules, assignments, and announcements for this specific subject class.</p>
                      <div className="flex flex-col gap-2">
                        <button onClick={() => setSelectedClass({ name: "Grade 7 - EF789", type: "Subject: Science", students: 31, isAdvisory: false })} className="w-full bg-slate-900 text-white font-bold py-2 rounded-lg hover:bg-slate-800 transition-colors">
                          Open Class Workspace
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            )
          ) : activeTab === "Module Library" ? (
            <ModuleLibrary />
          ) : activeTab === "Assignments" ? (
            <TeacherAssignments />
          ) : activeTab === "Manage Student Progress" ? (
            <div className="p-8 max-w-6xl mx-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-slate-800">Student Progress</h2>
                <button className="bg-white border border-gray-200 text-gray-700 font-bold py-2 px-6 rounded-lg hover:bg-gray-50 transition-colors shadow-sm flex items-center gap-2">
                  <span>🖨️</span> Export / Print Progress Report
                </button>
              </div>

              {/* Metrics Dashboard */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Class Average</h3>
                  <p className="text-4xl font-extrabold text-slate-800">86%</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Total Assessments</h3>
                  <p className="text-4xl font-extrabold text-slate-800">12</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Needs Attention</h3>
                  <p className="text-4xl font-extrabold text-rose-600">3 Students</p>
                </div>
              </div>

              {/* Data Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-gray-50/50 border-b border-gray-100">
                    <tr>
                      <th className="px-6 py-4 text-sm font-bold text-gray-700">Student Name</th>
                      <th className="px-6 py-4 text-sm font-bold text-gray-700">Assignments Completed</th>
                      <th className="px-6 py-4 text-sm font-bold text-gray-700">Current Grade</th>
                      <th className="px-6 py-4 text-sm font-bold text-gray-700 text-right">Trend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {[
                      { name: "John Doe", completed: "12/12", grade: "94%", trend: "📈" },
                      { name: "Maria Garcia", completed: "11/12", grade: "88%", trend: "📈" },
                      { name: "Sarah Connor", completed: "9/12", grade: "72%", trend: "📉" },
                    ].map((s, i) => (
                      <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 font-bold text-gray-800">{s.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{s.completed}</td>
                        <td className="px-6 py-4 font-bold text-slate-700">{s.grade}</td>
                        <td className="px-6 py-4 text-right">{s.trend}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Empty State Mockup (Commented out logically to show conditional design) */}
              {/* 
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-16 flex flex-col items-center justify-center">
                <span className="text-4xl mb-4">📊</span>
                <h3 className="text-xl font-bold text-gray-800 mb-2">No assessments have been taken yet</h3>
                <p className="text-gray-500">Once students complete assignments, their metrics will appear here.</p>
              </div> 
              */}
            </div>
          ) : activeTab === "Messages" ? (
            <div className="p-8 max-w-6xl mx-auto h-[80vh] flex flex-col">
              <h2 className="text-3xl font-bold text-slate-800 mb-6">Messaging Interface</h2>
              
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex-1 flex overflow-hidden">
                {/* Inbox List */}
                <div className="w-1/3 border-r border-gray-100 flex flex-col bg-gray-50/30">
                  <div className="p-4 border-b border-gray-100 bg-white">
                    <input type="text" placeholder="Search messages..." className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none text-sm" />
                  </div>
                  <div className="flex-1 overflow-y-auto">
                    {[
                      { name: "Grade 10 - AB123", preview: "Don't forget the assignment due tomorrow...", time: "10:00 AM" },
                      { name: "John Doe", preview: "Sir, I have a question regarding...", time: "Yesterday" },
                      { name: "Maria Garcia", preview: "Thank you for the extension.", time: "Mon" },
                    ].map((msg, i) => (
                      <div key={i} className={`p-4 border-b border-gray-100 cursor-pointer ${i === 0 ? 'bg-white border-l-4 border-l-rose-500' : 'hover:bg-white border-l-4 border-l-transparent'}`}>
                        <div className="flex justify-between items-start mb-1">
                          <p className="font-bold text-sm text-gray-800">{msg.name}</p>
                          <span className="text-[10px] text-gray-400 font-medium">{msg.time}</span>
                        </div>
                        <p className="text-xs text-gray-500 line-clamp-1">{msg.preview}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Composition Area */}
                <div className="w-2/3 flex flex-col">
                  <div className="p-4 border-b border-gray-100 flex items-center gap-4 bg-white">
                    <label className="text-sm font-bold text-gray-700">To:</label>
                    <select className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none text-sm bg-gray-50">
                      <option>All Students (Grade 10 - AB123)</option>
                      <option>John Doe</option>
                      <option>Jane Smith</option>
                    </select>
                  </div>
                  
                  <div className="flex-1 p-6 bg-white overflow-y-auto flex flex-col gap-4">
                    <div className="bg-rose-50 self-end p-4 rounded-2xl rounded-tr-sm max-w-[80%]">
                      <p className="text-sm text-rose-900 leading-relaxed">
                        Don't forget the assignment due tomorrow! Please make sure to review chapter 4 before submitting.
                      </p>
                      <p className="text-[10px] text-rose-400 mt-2 text-right">Today, 10:00 AM</p>
                    </div>
                  </div>

                  <div className="p-4 border-t border-gray-100 bg-gray-50/50">
                    <div className="flex flex-col gap-3">
                      <textarea placeholder="Type an academic update or announcement..." className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-400 outline-none text-sm resize-none h-24" />
                      <div className="flex justify-end">
                        <button className="bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold py-2.5 px-6 rounded-lg hover:from-rose-600 hover:to-orange-600 transition-colors shadow-sm flex items-center gap-2">
                          <span>✉️</span> Send Message
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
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
