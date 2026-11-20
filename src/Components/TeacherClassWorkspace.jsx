import { useState } from 'react';

export default function TeacherClassWorkspace({ classData, onBack }) {
  const [announcements, setAnnouncements] = useState([
    {
      id: 1,
      teacherName: "You",
      avatar: "👤",
      timestamp: "Today at 8:00 AM",
      content: "Welcome to class! Please review the syllabus I uploaded to the Module Library. Our first quiz will cover Contemporary Issues discussed in Chapter 1.",
      replies: [
        {
          id: 1,
          studentName: "Maria Clara",
          avatar: "👩‍🎓",
          timestamp: "9:15 AM",
          content: "Will the quiz be multiple choice or essay?"
        }
      ]
    },
    {
      id: 2,
      teacherName: "You",
      avatar: "👤",
      timestamp: "Yesterday at 3:45 PM",
      content: "Reminder: Project proposals for your community action plan are due next Friday. Let me know if you need help finding a topic.",
      replies: [
        {
          id: 3,
          studentName: "Juan Dela Cruz",
          avatar: "👨‍🎓",
          timestamp: "Yesterday at 4:20 PM",
          content: "Can we work in pairs for this project?"
        }
      ]
    }
  ]);

  const [newAnnouncement, setNewAnnouncement] = useState("");

  const handlePost = () => {
    if (!newAnnouncement.trim()) return;
    const newPost = {
      id: Date.now(),
      teacherName: "You",
      avatar: "👤",
      timestamp: "Just now",
      content: newAnnouncement,
      replies: []
    };
    setAnnouncements([newPost, ...announcements]);
    setNewAnnouncement("");
  };

  return (
    <div className="min-h-full bg-gray-50/50 p-6 font-sans">
      <div className="max-w-4xl mx-auto">
        
        {/* Back Button */}
        <button 
          onClick={onBack}
          className="flex items-center text-gray-500 hover:text-gray-900 font-medium mb-4 transition-colors"
        >
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Classes
        </button>

        {/* Class Header */}
        <div className={`${classData?.isAdvisory ? 'bg-gradient-to-r from-rose-500 to-orange-400' : 'bg-slate-800'} rounded-xl shadow-sm p-6 mb-6 text-white`}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">{classData?.name || "Grade 10 - AB123"}</h1>
              <div className="flex items-center text-white/80 mt-2 text-sm">
                <span className="font-medium bg-white/20 px-2 py-1 rounded text-white">{classData?.type || "Homeroom"}</span>
                <span className="mx-3 text-white/50">•</span>
                <span className="flex items-center">
                  <span className="mr-2">👥</span> {classData?.students || 34} Students
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3 hidden sm:flex">
              <button className="px-4 py-2 bg-indigo-50 text-indigo-700 font-bold rounded-lg hover:bg-indigo-100 transition-colors shadow-sm flex items-center gap-2">
                <span>📝</span> Create Quiz
              </button>
              <button className="px-4 py-2 bg-white text-slate-800 font-bold rounded-lg hover:bg-gray-100 transition-colors shadow-sm flex items-center gap-2">
                <span>📁</span> Manage Content
              </button>
            </div>
          </div>
        </div>

        {/* Create Announcement Input */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mb-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-xl flex-shrink-0">
              👤
            </div>
            <div className="flex-1 flex flex-col gap-3">
              <textarea 
                value={newAnnouncement}
                onChange={(e) => setNewAnnouncement(e.target.value)}
                placeholder="Announce something to your class..."
                className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 outline-none text-sm focus:bg-white focus:border-rose-400 focus:ring-2 focus:ring-rose-200 transition-all resize-none h-24"
              />
              <div className="flex justify-end items-center">
                <button 
                  onClick={handlePost}
                  className="bg-slate-900 text-white font-bold py-2 px-6 rounded-lg hover:bg-slate-800 transition-colors shadow-sm flex items-center gap-2 text-sm"
                >
                  <span className="text-base">📢</span> Post Announcement
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Announcement Feed */}
        <div className="space-y-6">
          {announcements.map((post) => (
            <div key={post.id} className="bg-white shadow-sm border border-gray-200 rounded-lg p-5">
              
              {/* Teacher Post Header */}
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-xl mr-3">
                  {post.avatar}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{post.teacherName}</h3>
                  <p className="text-xs text-gray-500">{post.timestamp}</p>
                </div>
              </div>
              
              {/* Main Content */}
              <div className="text-gray-800 text-sm leading-relaxed mb-6 whitespace-pre-wrap">
                {post.content}
              </div>

              {/* Comments Section */}
              <div className="border-t border-gray-100 pt-4">
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Class Comments</h4>
                
                <div className="space-y-4 mb-4">
                  {post.replies.map(reply => (
                    <div key={reply.id} className="flex pl-4 sm:pl-8">
                      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm mr-3 flex-shrink-0">
                        {reply.avatar}
                      </div>
                      <div className="flex-1 bg-gray-50 rounded-lg p-3">
                        <div className="flex items-baseline justify-between mb-1">
                          <span className="font-semibold text-sm text-gray-900">{reply.studentName}</span>
                          <span className="text-xs text-gray-500">{reply.timestamp}</span>
                        </div>
                        <p className="text-sm text-gray-700">{reply.content}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Input Area */}
                <div className="flex items-center mt-4 pt-2">
                  <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center text-sm mr-3 flex-shrink-0">
                    👤
                  </div>
                  <div className="flex-1 flex items-center bg-gray-50 border border-gray-200 rounded-full px-4 py-1.5 focus-within:border-rose-400 focus-within:bg-white transition-colors">
                    <input 
                      type="text" 
                      placeholder="Reply to this announcement..." 
                      className="flex-1 bg-transparent border-none outline-none text-sm text-gray-700 py-1"
                    />
                    <button className="ml-2 text-rose-600 font-bold text-sm hover:text-rose-800 px-2">
                      Post
                    </button>
                  </div>
                </div>
              </div>
              
            </div>
          ))}
        </div>
        
      </div>
    </div>
  );
}
