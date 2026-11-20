

export default function StudentLanding({ onSelectSubject }) {
  const subjects = [
    'Mathematics 10',
    'Science 10 (Physics & Chemistry)',
    'English 10 (World Literature)',
    'Filipino 10 (El Filibusterismo)',
    'Araling Panlipunan 10 (Contemporary Issues)',
    'MAPEH 10',
    'TLE 10 - ICT',
    'Edukasyon sa Pagpapakatao (EsP) 10',
    'Research 10',
    'Computer Programming 10'
  ];

  const handleSubjectClick = (subject) => {
    if (onSelectSubject) {
      onSelectSubject(subject);
    }
  };

  return (
    <div className="min-h-full bg-gray-50 p-6 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="bg-indigo-600 rounded-xl p-8 mb-8 text-white shadow-sm flex flex-col justify-center">
          <h1 className="text-3xl font-bold mb-2">Grade 10 Section AB-242</h1>
          <p className="text-indigo-100 text-lg">Select a class to enter your subject workspace.</p>
        </div>

        {/* Subject Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((subject, index) => (
            <div
              key={index}
              onClick={() => handleSubjectClick(subject)}
              className="bg-white shadow-sm border border-gray-200 rounded-lg hover:shadow-md cursor-pointer transition-shadow p-6 flex items-center h-full"
            >
              {/* Placeholder Icon Container */}
              <div className="flex-shrink-0 mr-4">
                <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
              </div>
              
              {/* Subject Info */}
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900 leading-tight">
                  {subject}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
