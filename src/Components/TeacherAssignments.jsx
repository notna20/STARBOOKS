import { useState } from 'react';

export default function TeacherAssignments() {
  const [activeTab, setActiveTab] = useState("To be checked");

  return (
    <div className="p-8 max-w-5xl mx-auto h-full flex flex-col font-sans">
      <h2 className="text-3xl font-bold text-slate-800 mb-6">Assignments & Quizzes</h2>
      
      {/* Header Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        <button 
          onClick={() => setActiveTab("To be checked")}
          className={`px-4 py-3 font-semibold ${activeTab === 'To be checked' ? 'text-gray-900 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}>
          To be checked
        </button>
        <button 
          onClick={() => setActiveTab("Passed deadline")}
          className={`px-4 py-3 font-semibold relative ${activeTab === 'Passed deadline' ? 'text-gray-900 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}>
          Passed deadline
          <span className="absolute top-3 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
        <button 
          onClick={() => setActiveTab("Finished")}
          className={`px-4 py-3 font-semibold ${activeTab === 'Finished' ? 'text-gray-900 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}>
          Finished
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeTab === "To be checked" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                <h3 className="font-bold text-gray-800">Grade 10 - AB123</h3>
                <span className="text-xs font-bold bg-amber-100 text-amber-700 px-2 py-1 rounded-md">24 Pending</span>
              </div>
              <div className="p-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <span className="text-xl">📝</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">Chapter 4: Cell Division Quiz</h4>
                    <p className="text-xs text-gray-500">Due Yesterday at 11:59 PM</p>
                  </div>
                </div>
                <button className="bg-slate-900 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-slate-800 transition-colors">
                  Review Submissions
                </button>
              </div>
              <div className="p-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-rose-100 rounded-lg flex items-center justify-center">
                    <span className="text-xl">✍️</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">Essay: The Impact of Climate Change</h4>
                    <p className="text-xs text-gray-500">Due Tuesday at 10:00 AM</p>
                  </div>
                </div>
                <button className="bg-slate-900 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-slate-800 transition-colors">
                  Review Submissions
                </button>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                <h3 className="font-bold text-gray-800">Grade 8 - CD456</h3>
                <span className="text-xs font-bold bg-amber-100 text-amber-700 px-2 py-1 rounded-md">12 Pending</span>
              </div>
              <div className="p-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <span className="text-xl">📝</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">Newton's Laws Worksheet</h4>
                    <p className="text-xs text-gray-500">Due Last Friday</p>
                  </div>
                </div>
                <button className="bg-slate-900 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-slate-800 transition-colors">
                  Review Submissions
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "Passed deadline" && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-16 flex flex-col items-center justify-center">
            <span className="text-5xl mb-4">⏳</span>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No past due assignments left to check</h3>
            <p className="text-gray-500">You're all caught up on older deadlines.</p>
          </div>
        )}

        {activeTab === "Finished" && (
          <div className="space-y-4">
            {[
              { class: "Grade 10 - AB123", name: "Chapter 3: Photosynthesis Quiz", date: "Checked on Sep 25" },
              { class: "Grade 8 - CD456", name: "Introduction to Motion", date: "Checked on Sep 20" },
              { class: "Grade 7 - EF789", name: "Science Fair Proposal", date: "Checked on Sep 18" },
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-xl">✅</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">{item.name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{item.class}</span>
                      <span className="text-xs text-gray-400">{item.date}</span>
                    </div>
                  </div>
                </div>
                <button className="text-indigo-600 font-bold text-sm hover:text-indigo-800">
                  View Grades
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
