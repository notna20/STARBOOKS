import { useEffect, useMemo, useRef, useState } from "react";
import {
  ALLOWED_MODULE_EXTENSIONS,
  GRADE_LEVELS,
  MODULE_STATUSES,
  SUBJECT_SUGGESTIONS,
  createModuleRequest,
  deleteModuleRequest,
  fetchModulesRequest,
  formatFileSize,
  updateModuleRequest,
  validateModuleFile,
} from "../api/modules";
import { ConfirmDeleteModal, ModalDialog } from "./ModalDialog";
import ModuleContentModal from "./ModuleContentModal";

const STATUS_BADGE_STYLES = {
  Published: "bg-green-100 text-green-700",
  "Pending Review": "bg-amber-100 text-amber-700",
  Draft: "bg-slate-100 text-slate-600",
};

const FILE_BADGE_STYLES = {
  PDF: "bg-rose-50 text-rose-700 border-rose-200",
  PPT: "bg-orange-50 text-orange-700 border-orange-200",
  PPTX: "bg-indigo-50 text-indigo-700 border-indigo-200",
};

const MIN_TABLE_ROWS = 8;

const INITIAL_FORM_STATE = {
  title: "",
  description: "",
  grade_level: "Grade 10",
  subject: "",
  status: "Published",
  file: null,
};

export default function SystemAdminModules() {
  const [modules, setModules] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");

  // Search and filter controls placed directly on top of the modules table
  const [searchQuery, setSearchQuery] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Upload / Edit modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingModule, setEditingModule] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM_STATE);
  const [formError, setFormError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete confirmation modal state
  const [deletingModule, setDeletingModule] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Content viewer modal state (PDF and PPT/PPTX preview)
  const [viewingModule, setViewingModule] = useState(null);

  const fileInputRef = useRef(null);

  useEffect(() => {
    let active = true;

    fetchModulesRequest()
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
    const query = searchQuery.trim().toLowerCase();

    return modules.filter((mod) => {
      const matchesGrade = gradeFilter === "All" || mod.grade_level === gradeFilter;
      const matchesStatus = statusFilter === "All" || mod.status === statusFilter;

      if (!matchesGrade || !matchesStatus) return false;
      if (!query) return true;

      return [mod.title, mod.description, mod.subject, mod.grade_level, mod.file_name, mod.file_type]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(query));
    });
  }, [modules, searchQuery, gradeFilter, statusFilter]);

  const hasActiveFilters = searchQuery.trim() !== "" || gradeFilter !== "All" || statusFilter !== "All";

  const clearFilters = () => {
    setSearchQuery("");
    setGradeFilter("All");
    setStatusFilter("All");
  };

  const openCreateModal = () => {
    setEditingModule(null);
    setForm(INITIAL_FORM_STATE);
    setFormError("");
    setIsFormOpen(true);
  };

  const openEditModal = (mod) => {
    setEditingModule(mod);
    setForm({
      title: mod.title,
      description: mod.description,
      grade_level: mod.grade_level,
      subject: mod.subject,
      status: mod.status,
      file: null,
    });
    setFormError("");
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (isSubmitting) return;
    setIsFormOpen(false);
    setEditingModule(null);
    setForm(INITIAL_FORM_STATE);
    setFormError("");
    setIsDragging(false);
  };

  const handleFileSelect = (file) => {
    if (!file) return;
    const validationError = validateModuleFile(file);
    if (validationError) {
      setFormError(validationError);
      return;
    }
    setFormError("");
    setForm((prev) => ({ ...prev, file }));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    handleFileSelect(droppedFile);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!form.title.trim()) {
      setFormError("Module title is required.");
      return;
    }
    if (!form.subject.trim()) {
      setFormError("Subject is required.");
      return;
    }
    if (!form.description.trim()) {
      setFormError("Module description is required.");
      return;
    }
    if (!editingModule && !form.file) {
      setFormError("Please select or drop a module file (.PDF, .PPT, .PPTX).");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingModule) {
        const updated = await updateModuleRequest(editingModule.id, form);
        setModules((prev) => prev.map((item) => (item.id === editingModule.id ? updated : item)));
        setFeedbackMessage(`Updated "${updated.title}".`);
      } else {
        const created = await createModuleRequest(form);
        setModules((prev) => [created, ...prev]);
        setFeedbackMessage(`Uploaded "${created.title}" to the shared module library.`);
      }
      setIsFormOpen(false);
      setEditingModule(null);
      setForm(INITIAL_FORM_STATE);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save module.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingModule || isDeleting) return;
    setIsDeleting(true);
    try {
      await deleteModuleRequest(deletingModule.id);
      setModules((prev) => prev.filter((item) => item.id !== deletingModule.id));
      setFeedbackMessage(`Deleted "${deletingModule.title}".`);
      setDeletingModule(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to delete module.");
      setDeletingModule(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Modules</h2>
          <p className="text-gray-500 text-sm mt-1">
            Search, upload, edit, and manage official DOST master learning modules.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold py-2.5 px-6 rounded-lg hover:from-rose-600 hover:to-orange-600 transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>+</span> Upload Module
        </button>
      </div>

      {/* Feedback / Error Banners */}
      {feedbackMessage && (
        <div className="mb-5 flex items-center justify-between bg-green-50 border border-green-200 text-green-800 text-sm font-medium px-4 py-3 rounded-xl">
          <span>✅ {feedbackMessage}</span>
          <button
            type="button"
            onClick={() => setFeedbackMessage("")}
            className="text-green-700 hover:text-green-900 font-bold ml-4 cursor-pointer"
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      )}

      {loadError && (
        <div role="alert" className="mb-5 flex items-center justify-between bg-red-50 border border-red-200 text-red-700 text-sm font-medium px-4 py-3 rounded-xl">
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

      {/* Search & Filter Bar on top of Modules Table */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search modules by title, description, subject, grade, or file..."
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
          <option value="All">All Grades</option>
          {GRADE_LEVELS.map((grade) => (
            <option key={grade} value={grade}>
              {grade}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none bg-white text-sm font-medium text-gray-700"
        >
          <option value="All">All Status</option>
          {MODULE_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-3 py-2.5 rounded-lg text-center whitespace-nowrap">
          {filteredModules.length} {filteredModules.length === 1 ? "module" : "modules"}
        </span>
      </div>

      {/* Modules Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden min-h-[520px] flex flex-col">
        {isLoading ? (
          <div className="p-16 flex-1 flex items-center justify-center text-gray-500 text-sm font-medium">
            Loading modules…
          </div>
        ) : (
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700">Module Title</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700">Grade &amp; Subject</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700">File</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700">Status</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700">Updated</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredModules.map((mod) => (
                  <tr key={mod.id} className="hover:bg-gray-50/50 transition-colors h-[57px]">
                    <td className="px-6 py-4 max-w-xs">
                      <button
                        type="button"
                        onClick={() => setViewingModule(mod)}
                        className="text-left font-semibold text-gray-800 hover:text-indigo-600 transition-colors text-sm cursor-pointer block group"
                        title="Click to view module content"
                      >
                        <span className="flex items-center gap-1.5">
                          <span>{mod.title}</span>
                          <span className="opacity-0 group-hover:opacity-100 text-indigo-500 text-xs transition-opacity">👁️</span>
                        </span>
                      </button>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-1">{mod.description}</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col items-start gap-1">
                        <span className="bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-md font-semibold text-xs">
                          {mod.grade_level}
                        </span>
                        <span className="text-xs text-gray-600 font-medium">{mod.subject}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => setViewingModule(mod)}
                        className="flex items-center gap-2 hover:bg-slate-100 p-1.5 -m-1.5 rounded-lg transition-colors text-left cursor-pointer group"
                        title={`Click to preview ${mod.file_name}`}
                      >
                        <span
                          className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${
                            FILE_BADGE_STYLES[mod.file_type] ?? "bg-gray-50 text-gray-700 border-gray-200"
                          }`}
                        >
                          {mod.file_type}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-gray-700 group-hover:text-indigo-600 transition-colors truncate max-w-[160px]" title={mod.file_name}>
                            {mod.file_name}
                          </p>
                          <p className="text-[11px] text-gray-400">{mod.file_size}</p>
                        </div>
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          STATUS_BADGE_STYLES[mod.status] ?? "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {mod.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">
                      {mod.updated_at}
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setViewingModule(mod)}
                        className="text-emerald-600 hover:text-emerald-800 font-semibold mr-4 text-sm cursor-pointer"
                        title="View and read module contents"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(mod)}
                        className="text-blue-600 hover:text-blue-800 font-semibold mr-4 text-sm cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingModule(mod)}
                        className="text-red-600 hover:text-red-800 font-semibold text-sm cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {/* If filtered with no results, show search notice on row 1 */}
                {filteredModules.length === 0 && hasActiveFilters && (
                  <tr className="h-[57px]">
                    <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-400">
                      No matching modules found.
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="text-rose-500 hover:text-rose-600 font-semibold ml-2 underline cursor-pointer"
                      >
                        Clear search &amp; filters
                      </button>
                    </td>
                  </tr>
                )}

                {/* Fill empty rows to keep the white table extended */}
                {Array.from({
                  length: Math.max(
                    0,
                    MIN_TABLE_ROWS -
                      filteredModules.length -
                      (filteredModules.length === 0 && hasActiveFilters ? 1 : 0)
                  ),
                }).map((_, i) => (
                  <tr key={`empty-${i}`} className="h-[57px]">
                    <td className="px-6 py-4 text-transparent select-none">&nbsp;</td>
                    <td className="px-6 py-4 text-transparent select-none">&nbsp;</td>
                    <td className="px-6 py-4 text-transparent select-none">&nbsp;</td>
                    <td className="px-6 py-4 text-transparent select-none">&nbsp;</td>
                    <td className="px-6 py-4 text-transparent select-none">&nbsp;</td>
                    <td className="px-6 py-4 text-transparent select-none">&nbsp;</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upload / Edit Module Modal */}
      {isFormOpen && (
        <ModalDialog
          title={editingModule ? "Edit Module" : "Upload New Module"}
          subtitle={
            editingModule
              ? "Update module details or replace the file in the shared library."
              : "Attach a .PDF, .PPT, or .PPTX file. Files are uploaded to the shared Starbooks library."
          }
          titleId="module-modal-title"
          onClose={closeFormModal}
          disabled={isSubmitting}
          maxWidthClass="max-w-2xl"
        >
          <form onSubmit={handleFormSubmit} className="flex flex-col flex-1 overflow-hidden">
            <div className="p-6 flex-1 overflow-y-auto flex flex-col gap-4">
              {formError && (
                <div role="alert" className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-4 py-2.5 rounded-lg">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Module Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Grade 10 Science - Quarter 1: Earth and Space"
                  value={form.title}
                  onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none text-sm font-medium text-gray-800"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Grade Level
                  </label>
                  <select
                    value={form.grade_level}
                    onChange={(e) => setForm((prev) => ({ ...prev, grade_level: e.target.value }))}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none bg-white text-sm"
                  >
                    {GRADE_LEVELS.map((grade) => (
                      <option key={grade} value={grade}>
                        {grade}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Subject
                  </label>
                  <input
                    type="text"
                    list="subject-suggestions"
                    placeholder="e.g. Science"
                    value={form.subject}
                    onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none text-sm"
                  />
                  <datalist id="subject-suggestions">
                    {SUBJECT_SUGGESTIONS.map((subj) => (
                      <option key={subj} value={subj} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none bg-white text-sm"
                  >
                    {MODULE_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Enter module description (topics covered, quarter, learning objectives)..."
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none text-sm resize-none leading-relaxed"
                />
              </div>

              {/* File Dropzone & Selected File Preview */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Module File {editingModule ? "(Optional replacement)" : ""}
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ALLOWED_MODULE_EXTENSIONS.join(",")}
                  onChange={(e) => {
                    handleFileSelect(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                  className="hidden"
                />

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`w-full border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center transition-colors cursor-pointer group ${
                    isDragging
                      ? "border-rose-400 bg-rose-50/70"
                      : "border-gray-300 bg-gray-50 hover:bg-rose-50/50 hover:border-rose-400"
                  }`}
                >
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform">
                    <span className="text-xl">📁</span>
                  </div>
                  <p className="text-sm font-bold text-gray-800 mb-1">
                    Drag and drop module file here
                  </p>
                  <p className="text-xs text-gray-500 mb-3">
                    or click to browse from your computer
                  </p>
                  <div className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg text-xs font-semibold">
                    Accepted formats: .PDF, .PPT, .PPTX
                  </div>
                </div>

                {/* Selected / Current file indicator */}
                {(form.file || editingModule) && (
                  <div className="mt-3 flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span>📄</span>
                      <span className="font-semibold text-gray-800 truncate">
                        {form.file ? form.file.name : `Current: ${editingModule.file_name}`}
                      </span>
                      <span className="text-gray-400 whitespace-nowrap">
                        ({form.file ? formatFileSize(form.file.size) : editingModule.file_size})
                      </span>
                    </div>
                    {form.file && (
                      <button
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, file: null }))}
                        className="text-red-600 hover:text-red-800 font-semibold ml-3 cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeFormModal}
                disabled={isSubmitting}
                className="px-5 py-2.5 bg-white border border-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 transition-colors shadow-sm flex items-center gap-2 text-sm disabled:opacity-60 cursor-pointer"
              >
                <span>💾</span>
                {isSubmitting
                  ? editingModule
                    ? "Saving..."
                    : "Uploading..."
                  : editingModule
                    ? "Save Changes"
                    : "Upload Module"}
              </button>
            </div>
          </form>
        </ModalDialog>
      )}

      {/* Delete Confirmation Modal */}
      {deletingModule && (
        <ConfirmDeleteModal
          title="Delete Module"
          titleId="delete-modal-title"
          description={
            <>
              Are you sure you want to delete{" "}
              <span className="font-bold text-gray-800">&ldquo;{deletingModule.title}&rdquo;</span>?
              This will remove it from the DOST Library table.
            </>
          }
          confirmLabel="Delete Module"
          isDeleting={isDeleting}
          onCancel={() => setDeletingModule(null)}
          onConfirm={handleConfirmDelete}
        />
      )}

      {/* Module Content Viewer Modal (PDF & PPT/PPTX) */}
      {viewingModule && (
        <ModuleContentModal
          module={viewingModule}
          onClose={() => setViewingModule(null)}
        />
      )}
    </div>
  );
}
