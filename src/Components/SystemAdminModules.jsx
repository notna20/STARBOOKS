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
  updateModuleStatusRequest,
  validateModuleFile,
  USE_MODULES_BACKEND_API,
} from "../api/modules";
import { appendLocalSystemActivity } from "../api/systemAdminActivity";
import { fetchSystemAdminOverviewRequest } from "../api/systemAdminOverview";
import { ConfirmDeleteModal, ModalDialog } from "./ModalDialog";
import ModuleContentModal from "./ModuleContentModal";

const STATUS_BADGE_STYLES = {
  Approved: "border border-emerald-200 bg-emerald-50 text-emerald-700",
  "Pending Review": "border border-amber-200 bg-amber-50 text-amber-800",
  Rejected: "border border-red-200 bg-red-50 text-red-700",
  Archived: "border border-slate-200 bg-slate-100 text-slate-600",
  Draft: "border border-slate-200 bg-slate-100 text-slate-600",
};

const FILE_BADGE_STYLES = {
  PDF: "bg-rose-50 text-rose-700 border-rose-200",
  PPT: "bg-orange-50 text-orange-700 border-orange-200",
  PPTX: "bg-indigo-50 text-indigo-700 border-indigo-200",
};

const PAGE_SIZE = 10;

const INITIAL_FORM_STATE = {
  title: "",
  description: "",
  grade_level: "Grade 10",
  subject: "",
  status: "Pending Review",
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
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);
  const [pendingDeleteIds, setPendingDeleteIds] = useState([]);
  const [activePartnerSchools, setActivePartnerSchools] = useState(0);
  const [isBulkUpdating, setIsBulkUpdating] = useState(false);

  // Upload / Edit modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingModule, setEditingModule] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM_STATE);
  const [formError, setFormError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete confirmation modal state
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

  useEffect(() => {
    let active = true;
    fetchSystemAdminOverviewRequest()
      .then((data) => {
        if (active) setActivePartnerSchools(data.stats?.active_partner_schools ?? 0);
      })
      .catch(() => {
        if (active) setActivePartnerSchools(0);
      });
    return () => { active = false; };
  }, []);

  const filteredModules = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return modules.filter((mod) => {
      const matchesGrade = gradeFilter === "All" || mod.grade_level === gradeFilter;
      const matchesStatus = statusFilter === "All" || mod.status === statusFilter;
      const matchesSubject = subjectFilter === "All" || mod.subject === subjectFilter;

      if (!matchesGrade || !matchesStatus || !matchesSubject) return false;
      if (!query) return true;

      return [mod.title, mod.description, mod.subject, mod.grade_level, mod.file_name, mod.file_type]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(query));
    });
  }, [modules, searchQuery, gradeFilter, statusFilter, subjectFilter]);

  const subjectOptions = useMemo(
    () => [...new Set([...SUBJECT_SUGGESTIONS, ...modules.map((module) => module.subject).filter(Boolean)])].sort((a, b) => a.localeCompare(b)),
    [modules],
  );
  const totalPages = Math.ceil(filteredModules.length / PAGE_SIZE);
  const pageModules = filteredModules.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const selectedModules = modules.filter((module) => selectedIds.includes(String(module.id)));
  const selectedPendingModules = selectedModules.filter((module) => module.status === "Pending Review");
  const pendingCount = modules.filter((module) => module.status === "Pending Review").length;
  const approvedCount = modules.filter((module) => module.status === "Approved").length;
  const hasActiveFilters = searchQuery.trim() !== "" || gradeFilter !== "All" || statusFilter !== "All" || subjectFilter !== "All";

  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [searchQuery, gradeFilter, statusFilter, subjectFilter]);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const toggleModuleSelection = (id) => {
    const key = String(id);
    setSelectedIds((current) => current.includes(key) ? current.filter((selected) => selected !== key) : [...current, key]);
  };

  const togglePageSelection = () => {
    const pageIds = pageModules.map((module) => String(module.id));
    const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
    setSelectedIds((current) => allSelected
      ? current.filter((id) => !pageIds.includes(id))
      : [...new Set([...current, ...pageIds])]);
  };

  const handleStatusChange = async (items, status) => {
    if (!items.length || isBulkUpdating) return;
    setIsBulkUpdating(true);
    setLoadError("");
    try {
      const updated = await Promise.all(items.map((module) => updateModuleStatusRequest(module.id, status)));
      const updates = new Map(updated.map((module) => [String(module.id), module]));
      setModules((current) => current.map((module) => updates.get(String(module.id)) ?? module));
      if (!USE_MODULES_BACKEND_API) {
        items.forEach((module) => appendLocalSystemActivity(`DOST System Admin ${status === "Approved" ? "approved" : "rejected"} '${module.title}'`));
      }
      setFeedbackMessage(`${items.length} module${items.length === 1 ? "" : "s"} ${status === "Approved" ? "approved" : "rejected"}.`);
      setSelectedIds((current) => current.filter((id) => !items.some((module) => String(module.id) === id)));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to update module status.");
      try { setModules(await fetchModulesRequest()); } catch { /* preserve the current table while showing the action error */ }
    } finally {
      setIsBulkUpdating(false);
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setGradeFilter("All");
    setStatusFilter("All");
    setSubjectFilter("All");
    setCurrentPage(1);
    setSelectedIds([]);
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
        if (!USE_MODULES_BACKEND_API && editingModule.status !== updated.status && ["Approved", "Rejected"].includes(updated.status)) {
          appendLocalSystemActivity(`DOST System Admin ${updated.status === "Approved" ? "approved" : "rejected"} '${updated.title}'`);
        }
      } else {
        const created = await createModuleRequest(form);
        setModules((prev) => [created, ...prev]);
        setFeedbackMessage(`Uploaded "${created.title}" to the shared module library.`);
        if (!USE_MODULES_BACKEND_API) appendLocalSystemActivity(`Uploaded new master module '${created.title}'`);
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
    if (!pendingDeleteIds.length || isDeleting) return;
    setIsDeleting(true);
    try {
      const removed = modules.filter((module) => pendingDeleteIds.includes(String(module.id)));
      await Promise.all(removed.map((module) => deleteModuleRequest(module.id)));
      setModules((prev) => prev.filter((item) => !pendingDeleteIds.includes(String(item.id))));
      if (!USE_MODULES_BACKEND_API) removed.forEach((module) => appendLocalSystemActivity(`Deleted master module '${module.title}'`));
      setFeedbackMessage(`Deleted ${removed.length} module${removed.length === 1 ? "" : "s"}.`);
      setPendingDeleteIds([]);
      setSelectedIds((current) => current.filter((id) => !pendingDeleteIds.includes(id)));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to delete module.");
      try { setModules(await fetchModulesRequest()); } catch { /* preserve the current table while showing the action error */ }
      setPendingDeleteIds([]);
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
          className="bg-[#0099D8] hover:bg-[#007EB5] text-white font-semibold py-2.5 px-6 rounded-lg transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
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
      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: "Total Master Modules", value: modules.length, icon: "▤", tone: "border-[#0099D8]/25 bg-[#0099D8]/5 text-[#0077B6]" },
          { label: "Pending Review", value: pendingCount, icon: "◷", tone: "border-[#F59E0B]/40 bg-amber-50 text-amber-800" },
          { label: "Approved / Live", value: approvedCount, icon: "✓", tone: "border-emerald-200 bg-emerald-50 text-emerald-700" },
          { label: "Active Partner Schools", value: activePartnerSchools, icon: "⌂", tone: "border-slate-200 bg-white text-slate-700" },
        ].map((stat) => (
          <div key={stat.label} className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 shadow-sm sm:p-4 ${stat.tone}`}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/80 text-lg font-extrabold">{stat.icon}</span>
            <div className="min-w-0"><p className="truncate text-xs font-semibold text-slate-500">{stat.label}</p><p className="mt-0.5 text-xl font-extrabold text-slate-900">{stat.value}</p></div>
          </div>
        ))}
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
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

        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          aria-label="Filter by subject"
          className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#0099D8]/20 outline-none bg-white text-sm font-medium text-gray-700"
        >
          <option value="All">All Subjects</option>
          {subjectOptions.map((subject) => <option key={subject} value={subject}>{subject}</option>)}
        </select>

        <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-3 py-2.5 rounded-lg text-center whitespace-nowrap">
          {filteredModules.length} {filteredModules.length === 1 ? "module" : "modules"}
        </span>
      </div>

      {selectedIds.length > 0 && (
        <div className="mb-4 flex flex-col gap-3 rounded-xl border border-[#B3E2F5] bg-[#E6F5FC] p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-slate-700">{selectedIds.length} module{selectedIds.length === 1 ? "" : "s"} selected</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!selectedPendingModules.length || isBulkUpdating} onClick={() => handleStatusChange(selectedPendingModules, "Approved")} className="rounded-lg bg-[#0099D8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#007EB5] disabled:cursor-not-allowed disabled:opacity-50">Approve Selected</button>
            <button type="button" disabled={isDeleting} onClick={() => setPendingDeleteIds(selectedIds)} className="rounded-lg bg-[#DC2626] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C] disabled:opacity-50">Delete Selected</button>
            <button type="button" onClick={() => setSelectedIds([])} className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">Clear selection</button>
          </div>
        </div>
      )}

      {/* Modules Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {isLoading ? (
          <div className="p-16 flex-1 flex items-center justify-center text-gray-500 text-sm font-medium">
            Loading modules…
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-t-2 border-[#0099D8] text-left">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr>
                  <th className="px-4 py-4 text-sm font-bold text-gray-700"><input type="checkbox" aria-label="Select all modules on this page" checked={pageModules.length > 0 && pageModules.every((module) => selectedIds.includes(String(module.id)))} onChange={togglePageSelection} className="h-4 w-4 accent-[#0099D8]" /></th>
                  <th className="px-4 py-4 text-sm font-bold text-gray-700">Module Title</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700">Grade &amp; Subject</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700">File</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700">Status</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700">Updated</th>
                  <th className="px-4 py-4 text-sm font-bold text-gray-700 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pageModules.map((mod) => (
                  <tr key={mod.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-4"><input type="checkbox" aria-label={`Select ${mod.title}`} checked={selectedIds.includes(String(mod.id))} onChange={() => toggleModuleSelection(mod.id)} className="h-4 w-4 accent-[#0099D8]" /></td>
                    <td className="px-4 py-4 max-w-xs">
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
                      <p className="mt-1 text-[11px] font-medium text-slate-400">{mod.source_label ?? (mod.uploader_role && mod.uploader_role !== "system_admin" ? "School / Teacher Admin" : "DOST-STII")}</p>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex flex-col items-start gap-1">
                        <span className="bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-md font-semibold text-xs">
                          {mod.grade_level}
                        </span>
                        <span className="text-xs text-gray-600 font-medium">{mod.subject}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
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
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          STATUS_BADGE_STYLES[mod.status] ?? "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {mod.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs text-gray-500 whitespace-nowrap">
                      {mod.updated_at}
                    </td>
                    <td className="px-4 py-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setViewingModule(mod)}
                        className="text-[#0077B6] hover:text-[#005F8F] font-semibold mr-3 text-sm cursor-pointer"
                        title="View and read module contents"
                      >
                        View
                      </button>
                      {mod.status === "Pending Review" && (
                        <span className="inline-flex items-center gap-2 mr-3">
                          <button type="button" disabled={isBulkUpdating} onClick={() => handleStatusChange([mod], "Approved")} className="rounded-md bg-[#0099D8] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#007EB5] disabled:opacity-50">Approve</button>
                          <button type="button" disabled={isBulkUpdating} onClick={() => handleStatusChange([mod], "Rejected")} className="rounded-md bg-[#DC2626] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#B91C1C] disabled:opacity-50">Reject</button>
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditModal(mod)}
                        className="text-blue-600 hover:text-blue-800 font-semibold mr-4 text-sm cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteIds([String(mod.id)])}
                        className="text-red-600 hover:text-red-800 font-semibold text-sm cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {/* If filtered with no results, show search notice on row 1 */}
                {pageModules.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-sm text-gray-400">
                      {hasActiveFilters ? "No matching modules found." : "No modules have been uploaded yet."}
                      <button
                        type="button"
                        onClick={clearFilters}
                        className={`text-[#0077B6] hover:text-[#005F8F] font-semibold ml-2 underline cursor-pointer ${hasActiveFilters ? "" : "hidden"}`}
                      >
                        Clear search &amp; filters
                      </button>
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>
        )}
        {!isLoading && totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3">
            <p className="text-xs text-slate-500">Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filteredModules.length)} of {filteredModules.length} modules</p>
            <nav aria-label="Modules pages" className="flex items-center gap-1">
              <button type="button" disabled={currentPage === 1} onClick={() => setCurrentPage((page) => page - 1)} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-40">Previous</button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => <button key={page} type="button" aria-current={page === currentPage ? "page" : undefined} onClick={() => setCurrentPage(page)} className={`h-9 min-w-9 rounded-lg px-2 text-sm font-semibold ${page === currentPage ? "bg-[#0099D8] text-white" : "text-slate-600 hover:bg-slate-100"}`}>{page}</button>)}
              <button type="button" disabled={currentPage === totalPages} onClick={() => setCurrentPage((page) => page + 1)} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-40">Next</button>
            </nav>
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
                    ? "Save"
                    : "Upload Module"}
              </button>
            </div>
          </form>
        </ModalDialog>
      )}

      {/* Delete Confirmation Modal */}
      {pendingDeleteIds.length > 0 && (
        <ConfirmDeleteModal
          title={pendingDeleteIds.length === 1 ? "Delete Module" : `Delete ${pendingDeleteIds.length} Modules`}
          titleId="delete-modal-title"
          description={
            <>
              Are you sure you want to delete {pendingDeleteIds.length === 1 ? "this module" : `${pendingDeleteIds.length} selected modules`}? This will remove them from the DOST Library table.
            </>
          }
          confirmLabel={pendingDeleteIds.length === 1 ? "Delete Module" : "Delete Selected"}
          isDeleting={isDeleting}
          onCancel={() => setPendingDeleteIds([])}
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
