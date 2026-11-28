import { useEffect, useState } from 'react';
import { fetchStudentAssignmentsRequest } from '../api/studentAssignments';
import AssignmentSubmissionList from './AssignmentSubmissionList';

export default function QuizzesAssignments() {
  const [activeTab, setActiveTab] = useState("Upcoming");
  const [publishedAssignments, setPublishedAssignments] = useState([]);

  useEffect(() => {
    let active = true;
    fetchStudentAssignmentsRequest()
      .then((items) => active && setPublishedAssignments(items))
      .catch(() => active && setPublishedAssignments([]));
    return () => { active = false; };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans">
      <div className="max-w-4xl mx-auto">
        {/* Header Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          <button 
            onClick={() => setActiveTab("Upcoming")}
            className={`px-4 py-3 font-semibold ${activeTab === 'Upcoming' ? 'text-gray-900 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}>
            Upcoming
          </button>
          <button 
            onClick={() => setActiveTab("Past due")}
            className={`px-4 py-3 font-medium relative ${activeTab === 'Past due' ? 'text-gray-900 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}>
            Past due
            <span className="absolute top-3 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          <button 
            onClick={() => setActiveTab("Completed")}
            className={`px-4 py-3 font-medium ${activeTab === 'Completed' ? 'text-gray-900 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}>
            Completed
          </button>
        </div>

        {publishedAssignments.length > 0 && <section className="mb-8 space-y-3" aria-labelledby="class-assignments-title">
          <div><h2 id="class-assignments-title" className="text-lg font-extrabold text-slate-900">Class assignments</h2><p className="mt-1 text-sm text-slate-500">Work assigned by your teachers.</p></div>
          {publishedAssignments.map((assignment) => <article key={assignment.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-indigo-700">{assignment.type}</span><h3 className="mt-2 font-bold text-slate-900">{assignment.title}</h3><p className="mt-1 text-xs text-slate-500">{assignment.class_name}{assignment.module_title ? ` · ${assignment.module_title}` : ""}</p></div><span className="text-xs font-semibold text-slate-500">{assignment.due_date ? `Due ${new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(assignment.due_date))}` : "No due date"}</span></div>{assignment.instructions && <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">{assignment.instructions}</p>}<p className="mt-3 text-xs font-semibold text-slate-500">Total points: {assignment.max_score}</p></article>)}
        </section>}
        <AssignmentSubmissionList assignments={publishedAssignments} onSubmitted={(assignmentId, submission) => setPublishedAssignments((items) => items.map((item) => item.id === assignmentId ? { ...item, submission } : item))} />

        {activeTab === "Upcoming" && (
          <>
            {/* Warning Banner */}
            <div className="flex items-center justify-between bg-red-50 p-3 rounded-md border border-red-100 mb-8">
              <div className="flex items-center text-red-800 text-sm">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                You have past due assignments
              </div>
              <button 
                onClick={() => setActiveTab("Past due")}
                className="text-red-700 hover:text-red-900 text-sm font-semibold underline">
                Review them
              </button>
            </div>

            {/* Group: Sep 29th Tomorrow */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3 ml-1">Sep 29th Tomorrow</h3>
              
              <div className="space-y-3">
                {/* Card 1 */}
                <div className="flex items-center bg-white shadow-sm border border-gray-200 rounded-md p-4 cursor-pointer hover:bg-gray-50 transition-colors">
                  {/* Left Icon */}
                  <div className="flex-shrink-0 mr-4">
                    <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                  </div>
                  {/* Middle Content */}
                  <div className="flex-1">
                    <h4 className="text-base font-bold text-gray-900">Chapter 4 Reading Reflection</h4>
                    <div className="flex items-center text-sm text-gray-500 mt-1">
                      <span>Due 11:59 PM</span>
                      <span className="mx-2">•</span>
                      <span>Aralin Panlipunan 10</span>
                    </div>
                  </div>
                  {/* Right Content */}
                  <div className="text-sm font-medium text-gray-600 ml-4">
                    10 points
                  </div>
                </div>
                
                {/* Card 2 */}
                <div className="flex items-center bg-white shadow-sm border border-gray-200 rounded-md p-4 cursor-pointer hover:bg-gray-50 transition-colors">
                  <div className="flex-shrink-0 mr-4">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-base font-bold text-gray-900">Midterm Review Quiz</h4>
                    <div className="flex items-center text-sm text-gray-500 mt-1">
                      <span>Due 11:59 PM</span>
                      <span className="mx-2">•</span>
                      <span>ENG101 Lit</span>
                    </div>
                  </div>
                  <div className="text-sm font-medium text-gray-600 ml-4">
                    50 points
                  </div>
                </div>
              </div>
            </div>

            {/* Divider: Next week */}
            <div className="relative py-4 mb-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-start">
                <span className="pr-3 text-sm font-medium text-gray-500 bg-gray-50">Next week</span>
              </div>
            </div>

            {/* Group: Oct 6th Tuesday */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3 ml-1">Oct 6th Tuesday</h3>
              
              <div className="space-y-3">
                {/* Card 3 */}
                <div className="flex items-center bg-white shadow-sm border border-gray-200 rounded-md p-4 cursor-pointer hover:bg-gray-50 transition-colors">
                  <div className="flex-shrink-0 mr-4">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                      </svg>
                    </div>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-base font-bold text-gray-900">Lab Report 2: Titration</h4>
                    <div className="flex items-center text-sm text-gray-500 mt-1">
                      <span>Due 5:00 PM</span>
                      <span className="mx-2">•</span>
                      <span>CHEM200 Sci</span>
                    </div>
                  </div>
                  <div className="text-sm font-medium text-gray-600 ml-4">
                    25 points
                  </div>
                </div>
              </div>
            </div>
            
            {/* Divider: Further out */}
            <div className="relative py-4 mb-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-start">
                <span className="pr-3 text-sm font-medium text-gray-500 bg-gray-50">Further out</span>
              </div>
            </div>
            
            {/* Group: Oct 15th Thursday */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3 ml-1">Oct 15th Thursday</h3>
              
              <div className="space-y-3">
                {/* Card 4 */}
                <div className="flex items-center bg-white shadow-sm border border-gray-200 rounded-md p-4 cursor-pointer hover:bg-gray-50 transition-colors">
                  <div className="flex-shrink-0 mr-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-base font-bold text-gray-900">Final Essay Draft</h4>
                    <div className="flex items-center text-sm text-gray-500 mt-1">
                      <span>Due 11:59 PM</span>
                      <span className="mx-2">•</span>
                      <span>ENG101 Lit</span>
                    </div>
                  </div>
                  <div className="text-sm font-medium text-gray-600 ml-4">
                    100 points
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === "Past due" && (
          <div className="text-center py-20 bg-white rounded-lg border border-gray-200 shadow-sm">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900">No past due assignments</h3>
            <p className="text-gray-500 mt-1">You're all caught up!</p>
          </div>
        )}

        {activeTab === "Completed" && (
          <div className="text-center py-20 bg-white rounded-lg border border-gray-200 shadow-sm">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900">No completed assignments yet</h3>
            <p className="text-gray-500 mt-1">Assignments you finish will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
