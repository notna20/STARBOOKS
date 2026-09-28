import { useState } from 'react';

export default function ModuleLibrary() {
  const [selectedGrade, setSelectedGrade] = useState("Grade 10");

  const grades = [
    "Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", 
    "Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10"
  ];

  // Common Philippine curriculum subjects across grades as requested
  const subjectsMap = {
    "Grade 1": ["Mother Tongue", "Mathematics 1", "Araling Panlipunan 1", "Edukasyon sa Pagpapakatao 1", "MAPEH 1"],
    "Grade 2": ["Mother Tongue", "Mathematics 2", "English 2", "Filipino 2", "Araling Panlipunan 2", "Edukasyon sa Pagpapakatao 2", "MAPEH 2"],
    "Grade 3": ["Mother Tongue", "Mathematics 3", "Science 3", "English 3", "Filipino 3", "Araling Panlipunan 3", "Edukasyon sa Pagpapakatao 3", "MAPEH 3"],
    "Grade 4": ["Mathematics 4", "Science 4", "English 4", "Filipino 4", "Araling Panlipunan 4", "EPP 4", "Edukasyon sa Pagpapakatao 4", "MAPEH 4"],
    "Grade 5": ["Mathematics 5", "Science 5", "English 5", "Filipino 5", "Araling Panlipunan 5", "EPP 5", "Edukasyon sa Pagpapakatao 5", "MAPEH 5"],
    "Grade 6": ["Mathematics 6", "Science 6", "English 6", "Filipino 6", "Araling Panlipunan 6", "TLE 6", "Edukasyon sa Pagpapakatao 6", "MAPEH 6"],
    "Grade 7": ["Mathematics 7", "Science 7", "English 7", "Filipino 7", "Araling Panlipunan 7", "TLE 7", "Edukasyon sa Pagpapakatao 7", "MAPEH 7"],
    "Grade 8": ["Mathematics 8", "Science 8", "English 8", "Filipino 8", "Araling Panlipunan 8", "TLE 8", "Edukasyon sa Pagpapakatao 8", "MAPEH 8"],
    "Grade 9": ["Mathematics 9", "Science 9", "English 9", "Filipino 9", "Araling Panlipunan 9", "TLE 9", "Edukasyon sa Pagpapakatao 9", "MAPEH 9"],
    "Grade 10": ["Mathematics 10", "Science 10", "English 10", "Filipino 10", "Araling Panlipunan 10", "TLE 10", "Edukasyon sa Pagpapakatao 10", "MAPEH 10", "Research 10", "Computer Programming 10"]
  };

  const currentSubjects = subjectsMap[selectedGrade] || [];

  return (
    <div className="flex h-full min-h-[calc(100vh-60px)] bg-white font-sans">
      
      {/* Internal Sidebar for Grades */}
      <div className="w-64 bg-gray-50 border-r border-gray-200 flex flex-col h-full">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-800">Browse Library</h2>
          <p className="text-xs text-gray-500 mt-1">Select a grade level</p>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-1">
          {grades.map(grade => (
            <button
              key={grade}
              onClick={() => setSelectedGrade(grade)}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors ${selectedGrade === grade ? 'bg-indigo-100 text-indigo-700' : 'text-gray-600 hover:bg-gray-200'}`}
            >
              {grade}
            </button>
          ))}
        </div>
      </div>

      {/* Main Library Area */}
      <div className="flex-1 flex flex-col h-full bg-white">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-white flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{selectedGrade} Modules</h1>
            <p className="text-gray-500 text-sm mt-1">{currentSubjects.length} subjects available</p>
          </div>
        </div>

        {/* Subjects Grid */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {currentSubjects.map((subject, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer group flex flex-col">
                
                {/* Book Cover Placeholder */}
                <div className="h-32 bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center p-4 relative overflow-hidden">
                  <div className="absolute top-2 right-2 bg-white/20 px-2 py-1 rounded text-xs font-bold text-white backdrop-blur-sm">
                    {selectedGrade}
                  </div>
                  <span className="text-4xl text-white opacity-80 group-hover:scale-110 transition-transform">📖</span>
                </div>
                
                {/* Subject Info */}
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-bold text-gray-900 leading-tight mb-2 flex-1">{subject}</h3>
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
                    <span className="text-xs font-medium text-indigo-600">PDF & Video</span>
                    <button className="text-xs bg-indigo-50 text-indigo-700 font-semibold px-3 py-1 rounded hover:bg-indigo-100 transition-colors">
                      Open
                    </button>
                  </div>
                </div>
                
              </div>
            ))}
          </div>
        </div>
        
      </div>
    </div>
  );
}
