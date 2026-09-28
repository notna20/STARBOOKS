import { useState } from 'react';

export default function MessagingInterface() {
  const [activeContact, setActiveContact] = useState(1);

  const contacts = [
    { id: 1, name: "Mr. Santos (Teacher)", role: "Teacher", status: "online", lastMessage: "Don't forget the assignment!" },
    { id: 2, name: "Maria Clara", role: "Student", status: "offline", lastMessage: "Can you send the notes?" },
    { id: 3, name: "Juan Dela Cruz", role: "Student", status: "online", lastMessage: "See you in class." },
  ];

  const messages = [
    { id: 1, sender: "Mr. Santos", text: "Hello! Remember that your project proposals are due this Friday.", time: "10:00 AM", isMine: false },
    { id: 2, sender: "Me", text: "Yes sir, I am almost done with mine.", time: "10:05 AM", isMine: true },
    { id: 3, sender: "Mr. Santos", text: "Great! Let me know if you need any help.", time: "10:10 AM", isMine: false },
  ];

  return (
    <div className="p-6 h-full min-h-[calc(100vh-140px)] flex flex-col font-sans">
      <div className="flex flex-1 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        
        {/* Left Sidebar (Contacts) */}
        <div className="w-1/3 border-r border-gray-200 bg-gray-50 flex flex-col">
          <div className="p-4 border-b border-gray-200 bg-white">
            <h2 className="text-xl font-bold text-gray-800">Messages</h2>
            <div className="mt-3 relative">
              <input 
                type="text" 
                placeholder="Search messages..." 
                className="w-full bg-gray-100 border-none rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {contacts.map((contact) => (
              <div 
                key={contact.id} 
                onClick={() => setActiveContact(contact.id)}
                className={`p-4 border-b border-gray-100 cursor-pointer flex items-center transition-colors ${activeContact === contact.id ? 'bg-indigo-50 border-l-4 border-l-indigo-600' : 'hover:bg-gray-100 border-l-4 border-l-transparent'}`}
              >
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-xl mr-3 shadow-sm border border-indigo-200">
                    {contact.role === "Teacher" ? "👨‍🏫" : "👩‍🎓"}
                  </div>
                  <div className={`absolute bottom-0 right-3 w-3 h-3 rounded-full border-2 border-white ${contact.status === 'online' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                </div>
                <div className="flex-1 overflow-hidden">
                  <h3 className="font-bold text-gray-900 truncate">{contact.name}</h3>
                  <p className="text-xs text-gray-500 truncate mt-1">{contact.lastMessage}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col bg-white">
          {/* Chat Header */}
          <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-white shadow-sm z-10">
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-lg mr-3 shadow-sm border border-indigo-200">
                👨‍🏫
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Mr. Santos (Teacher)</h3>
                <p className="text-xs text-green-600 font-medium">Online</p>
              </div>
            </div>
            <button className="text-gray-400 hover:text-indigo-600 transition-colors p-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
              </svg>
            </button>
          </div>

          {/* Chat History */}
          <div className="flex-1 overflow-y-auto p-6 bg-gray-50 space-y-4 flex flex-col">
            <div className="text-center text-xs text-gray-400 font-medium my-4 uppercase tracking-wider">Today</div>
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.isMine ? 'justify-end' : 'justify-start'}`}>
                {!msg.isMine && (
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-sm mr-2 flex-shrink-0 mt-1 shadow-sm border border-indigo-200">
                    👨‍🏫
                  </div>
                )}
                <div className={`max-w-[70%] ${msg.isMine ? 'order-1' : 'order-2'}`}>
                  <div className={`p-3 rounded-2xl shadow-sm ${msg.isMine ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'}`}>
                    {msg.text}
                  </div>
                  <div className={`text-xs text-gray-400 mt-1 ${msg.isMine ? 'text-right mr-1' : 'ml-1'}`}>
                    {msg.time}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Message Input */}
          <div className="p-4 bg-white border-t border-gray-200">
            <div className="flex items-center bg-gray-100 rounded-full px-4 py-2 border border-transparent focus-within:border-indigo-300 focus-within:bg-white transition-all shadow-sm">
              <button className="text-gray-400 hover:text-indigo-600 transition-colors p-1 mr-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
              </button>
              <input 
                type="text" 
                placeholder="Type a message..." 
                className="flex-1 bg-transparent border-none outline-none text-sm py-1"
              />
              <button className="ml-2 w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 transition-colors shadow-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
