import { useState } from 'react';

export default function SubjectAnnouncements({ subject, onBack }) {
  const [announcements] = useState([
    {
      id: 1,
      teacherName: "Mr. Santos",
      avatar: "👨‍🏫",
      timestamp: "Today at 8:00 AM",
      content: "Welcome to Araling Panlipunan 10! Please review the syllabus I uploaded to the Module Library. Our first quiz will cover Contemporary Issues discussed in Chapter 1.",
      replies: [
        {
          id: 1,
          studentName: "Maria Clara",
          avatar: "👩‍🎓",
          timestamp: "9:15 AM",
          content: "Will the quiz be multiple choice or essay?"
        },
        {
          id: 2,
          studentName: "Mr. Santos",
          avatar: "👨‍🏫",
          timestamp: "9:30 AM",
          content: "It will be a mix of both, Maria. Focus on the main concepts."
        }
      ]
    },
    {
      id: 2,
      teacherName: "Mr. Santos",
      avatar: "👨‍🏫",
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

  return (
    <div className="min-h-full bg-gray-50 p-6 font-sans">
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

        {/* Subject Header */}
        <div className="bg-indigo-600 rounded-xl shadow-sm border border-indigo-700 p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">{subject || "Araling Panlipunan 10 (Contemporary Issues)"}</h1>
              <div className="flex items-center text-indigo-100 mt-2 text-sm">
                <span className="font-medium bg-indigo-500 px-2 py-1 rounded text-white">Grade 10 Section AB-242</span>
                <span className="mx-3 text-indigo-300">•</span>
                <span className="flex items-center text-white">
                  <span className="mr-2">👨‍🏫</span> Teacher: Mr. Santos
                </span>
              </div>
            </div>
            <button className="hidden sm:block px-4 py-2 bg-white text-indigo-700 font-semibold rounded-lg hover:bg-indigo-50 transition-colors">
              View Modules
            </button>
          </div>
        </div>

        {/* Announcement Feed */}
        <div className="space-y-6">
          {announcements.map((post) => (
            <div key={post.id} className="bg-white shadow-sm border border-gray-200 rounded-lg p-5">
              
              {/* Teacher Post Header */}
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-xl mr-3">
                  {post.avatar}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{post.teacherName}</h3>
                  <p className="text-xs text-gray-500">{post.timestamp}</p>
                </div>
              </div>
              
              {/* Main Content */}
              <div className="text-gray-800 text-sm leading-relaxed mb-6">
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
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm mr-3 flex-shrink-0">
                    👤
                  </div>
                  <div className="flex-1 flex items-center bg-gray-50 border border-gray-200 rounded-full px-4 py-1.5 focus-within:border-indigo-400 focus-within:bg-white transition-colors">
                    <input 
                      type="text" 
                      placeholder="Ask a question or reply..." 
                      className="flex-1 bg-transparent border-none outline-none text-sm text-gray-700 py-1"
                    />
                    <button className="ml-2 text-indigo-600 font-medium text-sm hover:text-indigo-800 px-2">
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
