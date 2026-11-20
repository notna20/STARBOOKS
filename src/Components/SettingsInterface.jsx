export default function SettingsInterface() {
  return (
    <div className="p-8 max-w-4xl mx-auto w-full">
      <h2 className="text-3xl font-bold text-slate-800 mb-8">Account Settings</h2>
      
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
        <div className="p-6 border-b border-gray-100 bg-gray-50/50">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-rose-400 to-orange-400 flex items-center justify-center text-white text-2xl font-bold shadow-sm">
              👤
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">John Doe</h3>
              <p className="text-sm text-gray-500">Student • ID: 2023-10045</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Profile Information</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input type="text" defaultValue="John Doe" disabled className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-600 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <input type="email" defaultValue="student@school.edu" disabled className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-600 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
              <input type="tel" defaultValue="+1 (555) 012-3456" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 focus:border-rose-400 outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
              <select className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 focus:border-rose-400 outline-none transition-all appearance-none bg-white">
                <option>English</option>
                <option>Spanish</option>
                <option>Filipino</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Security</h4>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
              <input type="password" placeholder="••••••••" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 focus:border-rose-400 outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
              <input type="password" placeholder="••••••••" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 focus:border-rose-400 outline-none transition-all" />
            </div>
            <button className="w-full py-2 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-colors">
              Update Password
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Messages</h4>
          <div className="space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <p className="font-medium text-gray-900">Email Alerts</p>
                <p className="text-sm text-gray-500">Get notified about new assignments</p>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5 accent-rose-500" />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <p className="font-medium text-gray-900">SMS Alerts</p>
                <p className="text-sm text-gray-500">Receive urgent announcements via text</p>
              </div>
              <input type="checkbox" className="w-5 h-5 accent-rose-500" />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <p className="font-medium text-gray-900">Study Buddy Tips</p>
                <p className="text-sm text-gray-500">Daily learning recommendations</p>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5 accent-rose-500" />
            </label>
          </div>
        </div>
      </div>
      
      <div className="mt-8 flex justify-end gap-4">
        <button className="px-6 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors">
          Cancel
        </button>
        <button className="px-6 py-2 bg-gradient-to-r from-rose-500 to-orange-500 text-white font-medium rounded-lg hover:from-rose-600 hover:to-orange-600 transition-colors shadow-sm">
          Save Changes
        </button>
      </div>
    </div>
  );
}
