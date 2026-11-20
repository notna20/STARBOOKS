import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SettingsInterface from "../Components/SettingsInterface";
import ModuleLibrary from "../Components/ModuleLibrary";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("Manage Users");

  // State for Manage Users tab
  const [users, setUsers] = useState([
    { name: "John Doe", email: "john@student.edu", role: "Student" },
    { name: "Jane Smith", email: "jane@teacher.edu", role: "Teacher" },
    { name: "Maria Garcia", email: "maria@student.edu", role: "Student" },
  ]);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState("Student");

  const handleAddUser = () => {
    if (!newUserName.trim() || !newUserEmail.trim() || !newUserPassword.trim()) return;
    setUsers([...users, { name: newUserName.trim(), email: newUserEmail.trim(), role: newUserRole }]);
    setNewUserName("");
    setNewUserEmail("");
    setNewUserPassword("");
    setNewUserRole("Student");
  };

  const handleDeleteUser = (index) => {
    setUsers(users.filter((_, i) => i !== index));
  };

  const handleLogout = () => {
    navigate("/");
  };

  const tabs = [
    { id: "Manage Users", icon: "👥", label: "Manage Users" },
    { id: "Manage Class Sections", icon: "🏫", label: "Manage Class Sections" },
    { id: "Module Library", icon: "📖", label: "Module Library" },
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
                placeholder="Search system logs, users..." 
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
              <span className="hidden sm:inline-block">School Administrator</span>
            </button>
          </div>
        </header>

        {/* Main Dashboard Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50/50">
          {activeTab === "Settings" ? (
            <SettingsInterface />
          ) : activeTab === "Manage Users" ? (
            <div className="p-8 max-w-6xl mx-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-slate-800">Manage Users</h2>
                <button className="bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold py-2 px-6 rounded-lg hover:from-rose-600 hover:to-orange-600 transition-colors shadow-sm">
                  + Add User
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Data Table */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50/50 border-b border-gray-100">
                      <tr>
                        <th className="px-6 py-4 text-sm font-bold text-gray-700">Name</th>
                        <th className="px-6 py-4 text-sm font-bold text-gray-700">Email</th>
                        <th className="px-6 py-4 text-sm font-bold text-gray-700">Role</th>
                        <th className="px-6 py-4 text-sm font-bold text-gray-700 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {users.map((user, i) => (
                        <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-4 font-medium text-gray-800">{user.name}</td>
                          <td className="px-6 py-4 text-gray-500 text-sm">{user.email}</td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${user.role === 'Teacher' ? 'bg-indigo-100 text-indigo-700' : 'bg-green-100 text-green-700'}`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button className="text-blue-600 hover:text-blue-800 font-semibold mr-4 text-sm">Edit</button>
                            <button onClick={() => handleDeleteUser(i)} className="text-red-600 hover:text-red-800 font-semibold text-sm">Delete</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Input Form Mockup */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-max">
                  <h3 className="text-lg font-bold text-gray-800 mb-4 border-b border-gray-100 pb-2">Add / Edit User</h3>
                  <div className="flex flex-col gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Juan Dela Cruz" 
                        value={newUserName}
                        onChange={(e) => setNewUserName(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address</label>
                      <input 
                        type="email" 
                        placeholder="e.g. juan@student.edu" 
                        value={newUserEmail}
                        onChange={(e) => setNewUserEmail(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
                      <input 
                        type="password" 
                        placeholder="••••••••" 
                        value={newUserPassword}
                        onChange={(e) => setNewUserPassword(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Role</label>
                      <select 
                        value={newUserRole}
                        onChange={(e) => setNewUserRole(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none bg-white"
                      >
                        <option>Student</option>
                        <option>Teacher</option>
                      </select>
                    </div>
                    <button 
                      onClick={handleAddUser}
                      className="w-full mt-2 bg-slate-900 text-white font-bold py-2.5 rounded-lg hover:bg-slate-800 transition-colors"
                    >
                      Save to Database
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === "Manage Class Sections" ? (
            <div className="p-8 max-w-5xl mx-auto">
              <h2 className="text-3xl font-bold text-slate-800 mb-6">Manage Class Sections</h2>
              
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8 flex items-end gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Select Existing Section</label>
                  <input 
                    list="sections-list" 
                    placeholder="Search or select section..." 
                    defaultValue="Grade 10 - AB232"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none bg-white font-medium"
                  />
                  <datalist id="sections-list">
                    <option value="Grade 1 - XY842" />
                    <option value="Grade 2 - QW901" />
                    <option value="Grade 3 - PL345" />
                    <option value="Grade 7 - ZX567" />
                    <option value="Grade 8 - MN890" />
                    <option value="Grade 9 - CD123" />
                    <option value="Grade 10 - AB232" />
                    <option value="Grade 11 - EF456" />
                    <option value="Grade 12 - GH789" />
                  </datalist>
                </div>
                <div className="text-gray-400 font-bold px-2">OR</div>
                <button className="bg-gray-100 text-gray-800 border border-gray-200 font-bold py-2.5 px-6 rounded-lg hover:bg-gray-200 transition-colors">
                  + Create New Section
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                {/* Teacher Assignment */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col max-h-[500px]">
                  <h3 className="text-lg font-bold text-gray-800 mb-4 border-b border-gray-100 pb-2">Assign Teacher</h3>
                  <input type="text" placeholder="Search teacher..." className="w-full px-4 py-2 mb-4 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none text-sm" />
                  <div className="flex flex-col gap-3 overflow-y-auto pr-2 flex-1">
                    {["Jane Smith", "Robert Brown", "Emily White", "Michael Scott", "Sarah Connor"].map((t, i) => (
                      <label key={i} className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg cursor-pointer hover:bg-rose-50 transition-colors">
                        <input type="radio" name="teacher" className="w-4 h-4 accent-rose-500 flex-shrink-0" defaultChecked={i===0} />
                        <span className="font-medium text-gray-700 truncate">{t}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Student Assignment */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col max-h-[500px]">
                  <h3 className="text-lg font-bold text-gray-800 mb-4 border-b border-gray-100 pb-2 flex justify-between items-center">
                    Assign Students
                    <span className="text-xs font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded-md">4 selected</span>
                  </h3>
                  <input type="text" placeholder="Search students..." className="w-full px-4 py-2 mb-4 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none text-sm" />
                  <div className="flex flex-col gap-3 overflow-y-auto pr-2 flex-1">
                    {["John Doe", "Maria Garcia", "Alex Johnson", "Sarah Connor", "Michael Scott", "Jim Halpert", "Pam Beesly", "Dwight Schrute"].map((s, i) => (
                      <label key={i} className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg cursor-pointer hover:bg-rose-50 transition-colors">
                        <input type="checkbox" className="w-4 h-4 accent-rose-500 flex-shrink-0" defaultChecked={i < 4} />
                        <span className="font-medium text-gray-700 truncate">{s}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Modules Assignment */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col max-h-[500px]">
                  <h3 className="text-lg font-bold text-gray-800 mb-4 border-b border-gray-100 pb-2 flex justify-between items-center">
                    Assign Modules
                    <span className="text-xs font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded-md">2 selected</span>
                  </h3>
                  <input type="text" placeholder="Search modules..." className="w-full px-4 py-2 mb-4 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none text-sm" />
                  <div className="flex flex-col gap-3 overflow-y-auto pr-2 flex-1">
                    {["Grade 1 Math", "Grade 2 Science", "Grade 3 English", "Grade 7 History", "Grade 10 Physics", "Grade 11 Chemistry", "Grade 12 Calculus"].map((m, i) => (
                      <label key={i} className="flex items-start gap-3 p-3 border border-gray-100 rounded-lg cursor-pointer hover:bg-rose-50 transition-colors">
                        <input type="checkbox" className="w-4 h-4 accent-rose-500 flex-shrink-0 mt-0.5" defaultChecked={i < 2} />
                        <span className="font-medium text-gray-700 line-clamp-2">{m}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button className="bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold py-3 px-8 rounded-lg hover:from-rose-600 hover:to-orange-600 transition-colors shadow-md">
                  Save Roster
                </button>
              </div>
            </div>
          ) : activeTab === "Module Library" ? (
            <ModuleLibrary />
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
