import { useEffect, useMemo, useState } from "react";
import { fetchPublishedModulesForAllRequest } from "../api/schoolAdminModules";
import { GRADE_LEVELS } from "../api/modules";
import ModuleContentModal from "./ModuleContentModal";

const FILE_TYPE_BADGE_STYLES = {
  PDF: "bg-rose-100 text-rose-700",
  PPT: "bg-orange-100 text-orange-700",
  PPTX: "bg-orange-100 text-orange-700",
};

export default function ModuleLibrary() {
  const [selectedGrade, setSelectedGrade] = useState("All");
  const [modules, setModules] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [viewingModule, setViewingModule] = useState(null);

  useEffect(() => {
    let active = true;

    fetchPublishedModulesForAllRequest()
      .then((data) => {
        if (active) {
          setModules(data);
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(err instanceof Error ? err.message : "Failed to load modules.");
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredModules = useMemo(() => {
    if (selectedGrade === "All") return modules;
    return modules.filter((mod) => mod.grade_level === selectedGrade);
  }, [modules, selectedGrade]);

  return (
    <div className="flex h-full min-h-[calc(100vh-60px)] bg-white font-sans">
      {/* Internal Sidebar for Grades */}
      <div className="w-64 bg-gray-50 border-r border-gray-200 flex flex-col h-full">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-800">Browse Library</h2>
          <p className="text-xs text-gray-500 mt-1">Select a grade level</p>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-1">
          <button
            type="button"
            onClick={() => setSelectedGrade("All")}
            className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              selectedGrade === "All"
                ? "bg-indigo-100 text-indigo-700"
                : "text-gray-600 hover:bg-gray-200"
            }`}
          >
            All Grade Levels
          </button>
          {GRADE_LEVELS.map((grade) => (
            <button
              key={grade}
              type="button"
              onClick={() => setSelectedGrade(grade)}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                selectedGrade === grade
                  ? "bg-indigo-100 text-indigo-700"
                  : "text-gray-600 hover:bg-gray-200"
              }`}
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
            <h1 className="text-2xl font-bold text-gray-900">
              {selectedGrade === "All" ? "All Published Modules" : `${selectedGrade} Modules`}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {filteredModules.length} {filteredModules.length === 1 ? "module" : "modules"} available
            </p>
          </div>
        </div>

        {/* Modules Grid */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
          {loadError && (
            <div
              role="alert"
              className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm font-medium px-4 py-3 rounded-xl"
            >
              {loadError}
            </div>
          )}

          {isLoading ? (
            <div className="p-16 text-center text-gray-500 text-sm font-medium">
              Loading published modules…
            </div>
          ) : filteredModules.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-500 text-sm">
              No published modules available for {selectedGrade === "All" ? "this library" : selectedGrade} yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredModules.map((mod) => {
                const fileType = (mod.file_type || "PDF").toUpperCase();
                return (
                  <div
                    key={mod.id}
                    onClick={() => setViewingModule(mod)}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer group flex flex-col"
                  >
                    {/* Book Cover Placeholder */}
                    <div className="h-32 bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center p-4 relative overflow-hidden">
                      <div className="absolute top-2 right-2 bg-white/20 px-2 py-1 rounded text-xs font-bold text-white backdrop-blur-sm">
                        {mod.grade_level}
                      </div>
                      <span className="text-4xl text-white opacity-80 group-hover:scale-110 transition-transform">
                        📖
                      </span>
                    </div>

                    {/* Module Info */}
                    <div className="p-4 flex-1 flex flex-col">
                      <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
                        {mod.subject}
                      </p>
                      <h3 className="font-bold text-gray-900 leading-tight mb-2 flex-1">
                        {mod.title}
                      </h3>
                      <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded ${
                            FILE_TYPE_BADGE_STYLES[fileType] ?? "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {fileType}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setViewingModule(mod);
                          }}
                          className="text-xs bg-indigo-50 text-indigo-700 font-semibold px-3 py-1 rounded hover:bg-indigo-100 transition-colors cursor-pointer"
                        >
                          Open
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {viewingModule && (
        <ModuleContentModal module={viewingModule} onClose={() => setViewingModule(null)} />
      )}
    </div>
  );
}
