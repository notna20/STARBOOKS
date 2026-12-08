import { useEffect, useMemo, useState } from "react";
import {
  SCHOOL_ADMIN_STATUSES,
  createSchoolAdminRequest,
  deleteSchoolAdminRequest,
  fetchSchoolAdminsRequest,
  updateSchoolAdminRequest,
} from "../api/schoolAdmins";
import { ConfirmDeleteModal, ModalDialog } from "./ModalDialog";

const STATUS_BADGE_STYLES = {
  Active: "bg-green-100 text-green-700",
  Inactive: "bg-slate-100 text-slate-600",
};

const MIN_TABLE_ROWS = 8;

const INITIAL_FORM_STATE = {
  name: "",
  first_name: "",
  last_name: "",
  school: "",
  email: "",
  status: "Active",
  password: "",
  password_confirmation: "",
};

export default function SystemAdminSchoolAdmins() {
  const [admins, setAdmins] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");

  // Search and filter controls on top of the School Admins table
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Add / Edit modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM_STATE);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete confirmation modal state
  const [deletingAdmin, setDeletingAdmin] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    fetchSchoolAdminsRequest()
      .then((data) => {
        if (active) {
          setAdmins(data);
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(err instanceof Error ? err.message : "Failed to load school admins.");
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

  const filteredAdmins = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return admins.filter((admin) => {
      const matchesStatus = statusFilter === "All" || admin.status === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;

      return [admin.name, admin.school, admin.email, admin.status]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(query));
    });
  }, [admins, searchQuery, statusFilter]);

  const hasActiveFilters = searchQuery.trim() !== "" || statusFilter !== "All";

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
  };

  const openCreateModal = () => {
    setEditingAdmin(null);
    setForm(INITIAL_FORM_STATE);
    setFormError("");
    setIsFormOpen(true);
  };

  const openEditModal = (admin) => {
    setEditingAdmin(admin);
    setForm({
      name: admin.name,
      first_name: admin.name.split(" ")[0] || "",
      last_name: admin.name.split(" ").slice(1).join(" "),
      school: admin.school,
      email: admin.email,
      status: admin.status,
      password: "",
    });
    setFormError("");
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (isSubmitting) return;
    setIsFormOpen(false);
    setEditingAdmin(null);
    setForm(INITIAL_FORM_STATE);
    setFormError("");
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if ((!editingAdmin && (!form.first_name.trim() || !form.last_name.trim()))) {
      setFormError("First name and last name are required.");
      return;
    }
    if (!form.school.trim()) {
      setFormError("Assigned school or campus is required.");
      return;
    }
    if (!form.email.trim()) {
      setFormError("Username / email is required.");
      return;
    }
    if (!editingAdmin && !form.password.trim()) {
      setFormError("Password is required when creating a new School Admin.");
      return;
    }
    if (form.password && form.password.length < 12) {
      setFormError("Password must be at least 12 characters.");
      return;
    }
    if (!editingAdmin && form.password !== form.password_confirmation) {
      setFormError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingAdmin) {
        const updated = await updateSchoolAdminRequest(editingAdmin.id, form);
        setAdmins((prev) => prev.map((item) => (item.id === editingAdmin.id ? updated : item)));
        setFeedbackMessage(`Updated "${updated.name}".`);
      } else {
        const created = await createSchoolAdminRequest(form);
        setAdmins((prev) => [created, ...prev]);
        setFeedbackMessage(`Added "${created.name}" as School Admin.`);
      }
      setIsFormOpen(false);
      setEditingAdmin(null);
      setForm(INITIAL_FORM_STATE);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save school admin.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingAdmin || isDeleting) return;
    setIsDeleting(true);
    try {
      await deleteSchoolAdminRequest(deletingAdmin.id);
      setAdmins((prev) => prev.filter((item) => item.id !== deletingAdmin.id));
      setFeedbackMessage(`Deleted "${deletingAdmin.name}".`);
      setDeletingAdmin(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to delete school admin.");
      setDeletingAdmin(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Manage School Admins</h2>
          <p className="text-gray-500 text-sm mt-1">
            Search, create, edit, and manage School Administrator accounts for each campus.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold py-2.5 px-6 rounded-lg hover:from-rose-600 hover:to-orange-600 transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>+</span> Add School Admin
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

      {/* Search & Filter Bar on top of School Admins Table */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search school admins by name, campus, or username..."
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
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none bg-white text-sm font-medium text-gray-700"
        >
          <option value="All">All Status</option>
          {SCHOOL_ADMIN_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-3 py-2.5 rounded-lg text-center whitespace-nowrap">
          {filteredAdmins.length} {filteredAdmins.length === 1 ? "admin" : "admins"}
        </span>
      </div>

      {/* School Admins Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden min-h-[520px] flex flex-col">
        {isLoading ? (
          <div className="p-16 flex-1 flex items-center justify-center text-gray-500 text-sm font-medium">
            Loading school admins…
          </div>
        ) : (
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700">Full Name</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700">Assigned School / Campus</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700">Username / Email</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700">Status</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700">Updated</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredAdmins.map((admin) => (
                  <tr key={admin.id} className="hover:bg-gray-50/50 transition-colors h-[57px]">
                    <td className="px-6 py-4 font-semibold text-gray-800 text-sm whitespace-nowrap">
                      {admin.name}
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-sm">{admin.school}</td>
                    <td className="px-6 py-4 text-sm whitespace-nowrap">
                      <span className="bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md font-semibold text-xs">
                        {admin.email}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          STATUS_BADGE_STYLES[admin.status] ?? "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {admin.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">
                      {admin.updated_at}
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(admin)}
                        className="text-blue-600 hover:text-blue-800 font-semibold mr-4 text-sm cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingAdmin(admin)}
                        className="text-red-600 hover:text-red-800 font-semibold text-sm cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {/* If filtered with no results, show search notice on row 1 */}
                {filteredAdmins.length === 0 && hasActiveFilters && (
                  <tr className="h-[57px]">
                    <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-400">
                      No matching school admins found.
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="text-rose-500 hover:text-rose-600 font-semibold ml-2 underline cursor-pointer"
                      >
                        Clear search
                      </button>
                    </td>
                  </tr>
                )}

                {/* Fill empty rows to keep the white table extended */}
                {Array.from({
                  length: Math.max(
                    0,
                    MIN_TABLE_ROWS -
                      filteredAdmins.length -
                      (filteredAdmins.length === 0 && hasActiveFilters ? 1 : 0)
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

      {/* Add / Edit School Admin Modal */}
      {isFormOpen && (
        <ModalDialog
          title={editingAdmin ? "Edit School Admin" : "Add School Admin"}
          subtitle={
            editingAdmin
              ? "Update campus assignment, credentials, or account status."
              : "Provision a new School Administrator account."
          }
          titleId="school-admin-modal-title"
          onClose={closeFormModal}
          disabled={isSubmitting}
          maxWidthClass="max-w-lg"
        >
          <form onSubmit={handleFormSubmit} className="flex flex-col flex-1 overflow-hidden">
            <div className="p-6 flex-1 overflow-y-auto flex flex-col gap-4">
              {formError && (
                <div
                  role="alert"
                  className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-4 py-2.5 rounded-lg"
                >
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  First Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Maria"
      value={form.first_name}
                  onChange={(e) => setForm((prev) => ({ ...prev, first_name: e.target.value, name: `${e.target.value} ${prev.last_name}`.trim() }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none text-sm"
                />
              </div>

              {!editingAdmin && <div><label className="block text-sm font-semibold text-gray-700 mb-1">Last Name</label><input type="text" placeholder="e.g. Santos" value={form.last_name} onChange={(e) => setForm((prev) => ({ ...prev, last_name: e.target.value, name: `${prev.first_name} ${e.target.value}`.trim() }))} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none text-sm" /></div>}

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Assigned School / Campus
                </label>
                <input
                  type="text"
                  placeholder="e.g. San Roque National High School"
                  value={form.school}
                  onChange={(e) => setForm((prev) => ({ ...prev, school: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Username / Email
                  </label>
                  <input
                    type="text"
                    placeholder="Enter username"
                    value={form.email}
                    onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none text-sm"
                  />
                </div>

                {editingAdmin && <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none bg-white text-sm"
                  >
                    {SCHOOL_ADMIN_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Password {editingAdmin ? "(Optional)" : ""}
                </label>
                <input
                  type="password"
                  placeholder={editingAdmin ? "Leave blank to keep current password" : "••••••••"}
                  value={form.password}
                  onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none text-sm"
                />
              </div>

              {!editingAdmin && <div><label className="block text-sm font-semibold text-gray-700 mb-1">Repeat Password</label><input type="password" value={form.password_confirmation || ""} onChange={(e) => setForm((prev) => ({ ...prev, password_confirmation: e.target.value }))} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none text-sm" /></div>}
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
                className="px-6 py-2.5 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 transition-colors shadow-sm text-sm disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting
                  ? "Saving..."
                  : editingAdmin
                    ? "Save"
                    : "Save"}
              </button>
            </div>
          </form>
        </ModalDialog>
      )}

      {/* Delete Confirmation Modal */}
      {deletingAdmin && (
        <ConfirmDeleteModal
          title="Delete School Admin"
          titleId="delete-school-admin-modal-title"
          description={
            <>
              Are you sure you want to delete{" "}
              <span className="font-bold text-gray-800">&ldquo;{deletingAdmin.name}&rdquo;</span>{" "}
              ({deletingAdmin.school})? This will remove their administrator access.
            </>
          }
          confirmLabel="Delete Account"
          isDeleting={isDeleting}
          onCancel={() => setDeletingAdmin(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
}
