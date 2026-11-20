import { useState } from "react";
import SettingsInterface from "../Components/SettingsInterface";
import LogoutButton from "../Components/LogoutButton";
import { useAuth } from "../auth/useAuth";

export default function SystemAdminDashboard() {
  const { user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("Manage School Admins");

  // State for Manage School Admins tab
  const [admins, setAdmins] = useState([
    { name: "Maria Santos", school: "Bagong Silang Elementary School", username: "msantos@dost.edu.ph" },
    { name: "Roberto Cruz", school: "San Roque High School", username: "rcruz@dost.edu.ph" },
    { name: "Lucia Reyes", school: "Dinalupihan National High School", username: "lreyes@dost.edu.ph" },
  ]);
  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminSchool, setNewAdminSchool] = useState("");
  const [newAdminUsername, setNewAdminUsername] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");

  const handleAddAdmin = () => {
    if (!newAdminName.trim() || !newAdminSchool.trim() || !newAdminUsername.trim() || !newAdminPassword.trim()) return;
    setAdmins([...admins, { name: newAdminName.trim(), school: newAdminSchool.trim(), username: newAdminUsername.trim() }]);
    setNewAdminName("");
    setNewAdminSchool("");
    setNewAdminUsername("");
    setNewAdminPassword("");
  };

  const handleDeleteAdmin = (index) => {
    setAdmins(admins.filter((_, i) => i !== index));
  };

  const tabs = [
    { id: "Manage School Admins", icon: "🏫", label: "Manage School Admins" },
    { id: "Upload Master Modules", icon: "📚", label: "Upload Master Modules" },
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

          <div className="flex-1 flex justify-center px-6">
            <div className="relative w-full max-w-md">
              <input
                type="text"
                placeholder="Search school admins, modules..."
                className="w-full pl-10 pr-4 py-2 bg-gray-100/80 border border-gray-200 rounded-full outline-none text-sm focus:ring-2 focus:ring-rose-400 focus:bg-white transition-all shadow-inner"
              />
              <span className="absolute left-3 top-2.5 text-gray-400 text-sm">🔍</span>
            </div>
          </div>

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
            <div className="p-8 max-w-6xl mx-auto">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-slate-800">Manage School Admins</h2>
                  <p className="text-gray-500 text-sm mt-1">Create and manage School Administrator accounts for each campus.</p>
                </div>
                <button className="bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold py-2 px-6 rounded-lg hover:from-rose-600 hover:to-orange-600 transition-colors shadow-sm">
                  + Add School Admin
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Data Table */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50/50 border-b border-gray-100">
                      <tr>
                        <th className="px-6 py-4 text-sm font-bold text-gray-700">Full Name</th>
                        <th className="px-6 py-4 text-sm font-bold text-gray-700">Assigned School / Campus</th>
                        <th className="px-6 py-4 text-sm font-bold text-gray-700">Username</th>
                        <th className="px-6 py-4 text-sm font-bold text-gray-700 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {admins.map((admin, i) => (
                        <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-4 font-medium text-gray-800">{admin.name}</td>
                          <td className="px-6 py-4 text-gray-500 text-sm">{admin.school}</td>
                          <td className="px-6 py-4 text-sm">
                            <span className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md font-semibold text-xs">{admin.username}</span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button className="text-blue-600 hover:text-blue-800 font-semibold mr-4 text-sm">Edit</button>
                            <button onClick={() => handleDeleteAdmin(i)} className="text-red-600 hover:text-red-800 font-semibold text-sm">Delete</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Input Form */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-max">
                  <h3 className="text-lg font-bold text-gray-800 mb-4 border-b border-gray-100 pb-2">Add / Edit School Admin</h3>
                  <div className="flex flex-col gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Maria Santos"
                        value={newAdminName}
                        onChange={(e) => setNewAdminName(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Assigned School / Campus</label>
                      <input
                        type="text"
                        placeholder="e.g. San Roque National High School"
                        value={newAdminSchool}
                        onChange={(e) => setNewAdminSchool(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Username</label>
                      <input
                        type="text"
                        placeholder="e.g. msantos@dost.edu.ph"
                        value={newAdminUsername}
                        onChange={(e) => setNewAdminUsername(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={newAdminPassword}
                        onChange={(e) => setNewAdminPassword(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none"
                      />
                    </div>
                    <button
                      onClick={handleAddAdmin}
                      className="w-full mt-2 bg-slate-900 text-white font-bold py-2.5 rounded-lg hover:bg-slate-800 transition-colors"
                    >
                      Save to Database
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === "Upload Master Modules" ? (
            <div className="p-8 max-w-6xl mx-auto h-full flex flex-col">
              <div className="mb-6">
                <h2 className="text-3xl font-bold text-slate-800">Upload Master Modules</h2>
                <p className="text-gray-500 text-sm mt-1">Upload official DOST learning materials to the cloud library. School Admins will distribute these to their campuses.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 h-[600px]">
                {/* Existing Modules Library */}
                <div className="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full">
                  <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                    <h3 className="font-bold text-gray-800">DOST Cloud Library</h3>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
                    {[
                      { title: "Grade 10 Science - Q1", status: "Published", color: "bg-green-100 text-green-700" },
                      { title: "Grade 7 Mathematics", status: "Published", color: "bg-green-100 text-green-700" },
                      { title: "Grade 3 English Basics", status: "Pending Review", color: "bg-amber-100 text-amber-700" },
                      { title: "Grade 11 Physics", status: "Pending Review", color: "bg-amber-100 text-amber-700" },
                    ].map((item, i) => (
                      <div key={i} className="p-3 border border-gray-100 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <p className="font-semibold text-sm text-gray-800 mb-2">{item.title}</p>
                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${item.color}`}>
                          {item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Upload Editor Shell */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 h-full flex flex-col">
                  <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                    <h3 className="font-bold text-gray-800">Upload New Master Module</h3>
                  </div>
                  <div className="p-6 flex-1 flex flex-col gap-4 overflow-y-auto">
                    <input type="text" placeholder="Module Title..." className="text-2xl font-bold w-full outline-none border-b border-gray-200 pb-2 text-gray-800 placeholder-gray-300" />
                    <textarea placeholder="Enter module description (grade level, subject, quarter)..." className="w-full h-24 resize-none outline-none text-gray-600 text-sm leading-relaxed border-b border-gray-200 pb-2" />

                    <div className="w-full mt-4 flex-1 border-2 border-dashed border-gray-300 rounded-xl p-10 flex flex-col items-center justify-center bg-gray-50 hover:bg-rose-50/50 hover:border-rose-400 transition-colors cursor-pointer group">
                      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform">
                        <span className="text-2xl">📁</span>
                      </div>
                      <h3 className="text-xl font-bold text-gray-800 mb-2">Drag and drop files here</h3>
                      <p className="text-gray-500 mb-4">or click to browse from your computer</p>
                      <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg text-sm font-semibold">
                        Accepted file formats: .PDF, .PPT, .PPTX
                      </div>
                    </div>
                  </div>
                  <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-3">
                    <button className="px-6 py-2 bg-slate-900 text-white font-semibold rounded-lg hover:bg-slate-800 transition-colors shadow-sm flex items-center gap-2">
                      <span className="text-lg">☁️</span> Publish to DOST Cloud Library
                    </button>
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

