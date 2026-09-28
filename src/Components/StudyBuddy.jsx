import { useState } from 'react';

export default function StudyBuddy() {
  const [messages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: "Hi there! I'm your Starbooks Study Buddy ✨. I can help you understand difficult topics, create practice quizzes, or review your lessons. What would you like to learn today?"
    }
  ]);

  const suggestions = [
    "Explain Photosynthesis like I'm 5",
    "Create a 5-question Math practice quiz",
    "Summarize Chapter 1 of El Filibusterismo",
    "Help me brainstorm for my Research paper"
  ];

  return (
    <div className="p-6 h-full min-h-[calc(100vh-140px)] flex flex-col font-sans">
      <div className="flex flex-col flex-1 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm max-w-5xl mx-auto w-full">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white text-center shadow-sm">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-3xl mx-auto mb-3 shadow-inner">
            ✨
          </div>
          <h2 className="text-2xl font-bold">Study Buddy AI</h2>
          <p className="text-indigo-100 text-sm mt-1">Your 24/7 offline learning assistant</p>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50 flex flex-col gap-6">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.sender === 'ai' && (
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white mr-3 flex-shrink-0 shadow-sm">
                  ✨
                </div>
              )}
              
              <div className={`max-w-[80%] p-4 rounded-2xl shadow-sm ${msg.sender === 'user' ? 'bg-indigo-600 text-white rounded-tr-sm' : 'bg-white border border-gray-200 text-gray-800 rounded-tl-sm'}`}>
                <p className="leading-relaxed">{msg.text}</p>
              </div>

              {msg.sender === 'user' && (
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-xl ml-3 flex-shrink-0 shadow-sm border border-indigo-200">
                  👤
                </div>
              )}
            </div>
          ))}

          {/* Suggestions */}
          {messages.length === 1 && (
            <div className="mt-4">
              <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-3 ml-14">Suggested questions</p>
              <div className="flex flex-wrap gap-2 ml-14">
                {suggestions.map((sug, idx) => (
                  <button 
                    key={idx}
                    className="bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 hover:border-indigo-300 px-4 py-2 rounded-full text-sm font-medium transition-colors shadow-sm"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-gray-200">
          <div className="max-w-4xl mx-auto flex items-end bg-gray-50 rounded-2xl border border-gray-200 focus-within:border-indigo-400 focus-within:bg-white transition-all shadow-inner p-2">
            <button className="p-2 text-gray-400 hover:text-indigo-600 transition-colors rounded-full hover:bg-indigo-50">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
            </button>
            <textarea 
              placeholder="Ask Study Buddy a question..." 
              className="flex-1 bg-transparent border-none outline-none text-gray-700 py-2 px-2 resize-none max-h-32 min-h-[44px]"
              rows={1}
            ></textarea>
            <button className="m-1 p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow-sm self-end">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
          <div className="text-center mt-2">
            <span className="text-xs text-gray-400">Study Buddy can make mistakes. Consider verifying important information.</span>
          </div>
        </div>

      </div>
    </div>
  );
}
