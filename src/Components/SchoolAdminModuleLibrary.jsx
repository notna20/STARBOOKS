import { useEffect, useMemo, useState } from "react";
import { fetchSchoolAdminModulesRequest } from "../api/schoolAdminModules";
import ModuleContentModal from "./ModuleContentModal";

const FILE_TYPE_BADGE_STYLES = {
  PDF: "bg-rose-100 text-rose-700",
  PPT: "bg-orange-100 text-orange-700",
  PPTX: "bg-orange-100 text-orange-700",
};

export default function SchoolAdminModuleLibrary({ fetchModules = fetchSchoolAdminModulesRequest }) {
  const [modules, setModules] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [viewingModule, setViewingModule] = useState(null);

  useEffect(() => {
    let active = true;

    fetchModules()
      .then((data) => {
        if (active) {
          setModules(data);
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(err instanceof Error ? err.message : "Failed to load DOST modules.");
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
  }, [fetchModules]);

  const gradeOptions = useMemo(() => {
    const unique = new Set(modules.map((m) => m.grade_level).filter(Boolean));
    return Array.from(unique);
  }, [modules]);

  const filteredModules = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return modules.filter((mod) => {
      if (gradeFilter !== "All" && mod.grade_level !== gradeFilter) return false;
      if (typeFilter !== "All") {
        const type = (mod.file_type || "").toUpperCase();
        if (typeFilter === "PPT" ? !type.startsWith("PPT") : type !== typeFilter) {
          return false;
        }
      }
      if (!query) return true;

      return [mod.title, mod.subject, mod.grade_level, mod.description, mod.file_name]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(query));
    });
  }, [modules, searchQuery, gradeFilter, typeFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== "" || gradeFilter !== "All" || typeFilter !== "All";

  const clearFilters = () => {
    setSearchQuery("");
    setGradeFilter("All");
    setTypeFilter("All");
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Module Library</h2>
          <p className="text-gray-500 text-sm mt-1">
            Read-only access to official master learning modules uploaded by DOST System Admin.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold self-start sm:self-auto">
          <span>🏛️</span> DOST Official Library (Read-Only)
        </span>
      </div>

      {loadError && (
        <div
          role="alert"
          className="mb-5 flex items-center justify-between bg-red-50 border border-red-200 text-red-700 text-sm font-medium px-4 py-3 rounded-xl"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => setLoadError("")}
            className="text-red-700 hover:text-red-900 font-bold ml-4 cursor-pointer"
            aria-label="Dismiss error"
          >
            ✕
          </button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search DOST modules by title, subject, grade level, or file..."
            className="w-full pl-10 pr-9 py-2.5 bg-gray-50 border border-gray-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-rose-400 focus:bg-white transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs font-bold cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        <select
          value={gradeFilter}
          onChange={(e) => setGradeFilter(e.target.value)}
          aria-label="Filter by grade level"
          className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none bg-white text-sm font-medium text-gray-700"
        >
          <option value="All">All Grade Levels</option>
          {gradeOptions.map((grade) => (
            <option key={grade} value={grade}>
              {grade}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter by file type"
          className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none bg-white text-sm font-medium text-gray-700"
        >
          <option value="All">All Formats</option>
          <option value="PDF">PDF</option>
          <option value="PPT">PPT / PPTX</option>
        </select>

        <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-3 py-2.5 rounded-lg text-center whitespace-nowrap">
          {filteredModules.length} {filteredModules.length === 1 ? "module" : "modules"}
        </span>
      </div>

      {/* Read-Only Module Cards Grid */}
      {isLoading ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-16 text-center text-gray-500 text-sm font-medium">
          Loading DOST modules…
        </div>
      ) : filteredModules.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-16 text-center">
          <p className="text-gray-500 text-sm font-medium">
            {hasActiveFilters
              ? "No DOST modules match your search filters."
              : "No official DOST modules have been published yet."}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 text-rose-500 hover:text-rose-600 font-semibold text-sm underline cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredModules.map((mod) => {
            const fileType = (mod.file_type || "PDF").toUpperCase();
            return (
              <div
                key={mod.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all flex flex-col"
              >
                <div className="h-28 bg-gradient-to-br from-slate-800 to-indigo-900 flex items-center justify-between px-5 relative">
                  <span className="text-3xl">📖</span>
                  <div className="flex items-center gap-2">
                    <span className="bg-white/15 text-white text-xs font-bold px-2.5 py-1 rounded-full backdrop-blur-sm">
                      {mod.grade_level}
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        FILE_TYPE_BADGE_STYLES[fileType] ?? "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {fileType}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
                    {mod.subject}
                  </p>
                  <h3 className="font-bold text-slate-800 text-base leading-snug mb-2">
                    {mod.title}
                  </h3>
                  {mod.description && (
                    <p className="text-xs text-gray-500 line-clamp-2 mb-4">{mod.description}</p>
                  )}

                  <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                    <span className="text-xs text-gray-400 font-mono truncate">
                      {mod.file_name} {mod.file_size ? `(${mod.file_size})` : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() => setViewingModule(mod)}
                      className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg text-xs transition-colors cursor-pointer shrink-0"
                    >
                      View
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {viewingModule && (
        <ModuleContentModal module={viewingModule} onClose={() => setViewingModule(null)} />
      )}
    </div>
  );
}
