import { useEffect, useMemo, useState } from "react";
import {
  SCHOOL_USER_ROLES,
  createSchoolAdminUserRequest,
  deleteSchoolAdminUserRequest,
  fetchSchoolAdminUsersRequest,
  updateSchoolAdminUserRequest,
} from "../api/schoolAdminUsers";
import { ConfirmDeleteModal, ModalDialog } from "./ModalDialog";
import { useAuth } from "../auth/useAuth";

const ROLE_BADGE_STYLES = {
  Teacher: "bg-indigo-100 text-indigo-700",
  Student: "bg-green-100 text-green-700",
};

const MIN_TABLE_ROWS = 8;

const INITIAL_FORM_STATE = {
  first_name: "",
  last_name: "",
  email: "",
  password: "",
  password_confirmation: "",
  role: "Student",
};

export default function SchoolAdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");

  // Search and filter controls
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  // Add / Edit modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM_STATE);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete confirmation modal state
  const [deletingUser, setDeletingUser] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    fetchSchoolAdminUsersRequest()
      .then((data) => {
        if (active) {
          setUsers(data.filter((item) => Number(item.school_id) === Number(currentUser?.schoolId)));
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(err instanceof Error ? err.message : "Failed to load user accounts.");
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
  }, [currentUser?.schoolId]);

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return users.filter((user) => {
      const matchesRole = roleFilter === "All" || user.role === roleFilter;
      if (!matchesRole) return false;
      if (!query) return true;

      return [user.email, user.role]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(query));
    });
  }, [users, searchQuery, roleFilter]);

  const hasActiveFilters = searchQuery.trim() !== "" || roleFilter !== "All";

  const clearFilters = () => {
    setSearchQuery("");
    setRoleFilter("All");
  };

  const openCreateModal = () => {
    setEditingUser(null);
    setForm(INITIAL_FORM_STATE);
    setFormError("");
    setIsFormOpen(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setForm({
      email: (user.email || "").split("@")[0],
      password: "",
      role: user.role || "Student",
    });
    setFormError("");
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (isSubmitting) return;
    setIsFormOpen(false);
    setEditingUser(null);
    setForm(INITIAL_FORM_STATE);
    setFormError("");
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!form.email.trim()) {
      setFormError("Username / email is required.");
      return;
    }
    if (!editingUser && (!form.first_name.trim() || !form.last_name.trim())) {
      setFormError("First name and last name are required.");
      return;
    }
    if (!editingUser && !form.password.trim()) {
      setFormError("Password is required when creating a new account.");
      return;
    }
    if (form.password && form.password.length < 8) {
      setFormError("Password must be at least 8 characters.");
      return;
    }
    if (!editingUser && form.password !== form.password_confirmation) {
      setFormError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingUser) {
        const updated = await updateSchoolAdminUserRequest(editingUser.id, form);
        setUsers((prev) => prev.map((item) => (item.id === editingUser.id ? updated : item)));
        setFeedbackMessage(`Updated "${updated.email}".`);
      } else {
        const created = await createSchoolAdminUserRequest(form);
        setUsers((prev) => [created, ...prev]);
        setFeedbackMessage(`Added "${created.email}" as ${created.role}.`);
      }
      setIsFormOpen(false);
      setEditingUser(null);
      setForm(INITIAL_FORM_STATE);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save user account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingUser || isDeleting) return;
    setIsDeleting(true);
    try {
      await deleteSchoolAdminUserRequest(deletingUser.id);
      setUsers((prev) => prev.filter((item) => item.id !== deletingUser.id));
      setFeedbackMessage(`Deleted "${deletingUser.name}".`);
      setDeletingUser(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to delete user account.");
      setDeletingUser(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Manage Users</h2>
          <p className="text-gray-500 text-sm mt-1">
            Create, search, edit, and manage Teacher and Student accounts for your school.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="bg-[#0099D8] hover:bg-[#007EB5] text-white font-semibold py-2.5 px-6 rounded-lg transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>+</span> Add User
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

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by full name, username/email, grade level, or section..."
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
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          aria-label="Filter by role"
          className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none bg-white text-sm font-medium text-gray-700"
        >
          <option value="All">All Roles</option>
          {SCHOOL_USER_ROLES.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>

        <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-3 py-2.5 rounded-lg text-center whitespace-nowrap">
          {filteredUsers.length} {filteredUsers.length === 1 ? "user" : "users"}
        </span>
      </div>

      {/* Users Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden min-h-[520px] flex flex-col">
        {isLoading ? (
          <div className="p-16 flex-1 flex items-center justify-center text-gray-500 text-sm font-medium">
            Loading users…
          </div>
        ) : (
          <div className="overflow-x-auto flex-1">
            <table className="w-full border-t-2 border-[#0099D8] text-left">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700">Role</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700">Username / Email</th>
                  <th className="px-6 py-4 text-sm font-bold text-gray-700 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50/50 transition-colors h-[57px]">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          ROLE_BADGE_STYLES[user.role] ?? "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm whitespace-nowrap">
                      <span className="bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md font-semibold text-xs">
                        {user.email}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(user)}
                        className="text-blue-600 hover:text-blue-800 font-semibold mr-4 text-sm cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingUser(user)}
                        className="text-red-600 hover:text-red-800 font-semibold text-sm cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredUsers.length === 0 && !hasActiveFilters && (
                  <tr className="h-[57px]">
                    <td colSpan={4} className="px-6 py-4 text-center text-sm text-gray-400">
                      No Teacher or Student accounts yet. Click &ldquo;+ Add User&rdquo; to create one.
                    </td>
                  </tr>
                )}

                {filteredUsers.length === 0 && hasActiveFilters && (
                  <tr className="h-[57px]">
                    <td colSpan={4} className="px-6 py-4 text-center text-sm text-gray-400">
                      No matching users found.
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

                {Array.from({
                  length: Math.max(
                    0,
                    MIN_TABLE_ROWS -
                      filteredUsers.length -
                      (filteredUsers.length === 0 ? 1 : 0)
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

      {/* Add / Edit User Modal */}
      {isFormOpen && (
        <ModalDialog
          title={editingUser ? "Edit User Account" : "Add User Account"}
          subtitle={
            editingUser
              ? "Update account details, role, or credentials."
              : "Provision a new Teacher or Student account."
          }
          titleId="school-user-modal-title"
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
                {!editingUser && <div className="flex flex-col gap-4"><label className="block text-sm font-semibold text-gray-700">First Name<input type="text" value={form.first_name} onChange={(e) => setForm((prev) => ({ ...prev, first_name: e.target.value }))} className="mt-1 w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm" /></label><label className="block text-sm font-semibold text-gray-700">Last Name<input type="text" value={form.last_name} onChange={(e) => setForm((prev) => ({ ...prev, last_name: e.target.value }))} className="mt-1 w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm" /></label></div>}
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Role
                </label>
                <select
                  value={form.role}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      role: e.target.value,
                    }))
                  }
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none bg-white text-sm font-medium"
                >
                  {SCHOOL_USER_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Username / Email
                </label>
                <span className="mt-1 flex overflow-hidden rounded-lg border border-gray-200 focus-within:border-[#0099D8] focus-within:ring-2 focus-within:ring-[#0099D8]/20">
                  <input
                    type="text"
                    placeholder="e.g. msantos"
                    value={form.email}
                    onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value.split("@")[0] }))}
                    className="min-w-0 flex-1 px-4 py-2.5 text-sm outline-none"
                  />
                  <span className="bg-slate-100 px-3 py-2.5 text-sm text-slate-600">@{currentUser?.schoolDomain || "school.edu.ph"}</span>
                </span>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Password {editingUser ? "(Optional)" : ""}
                </label>
                <input
                  type="password"
                  placeholder={editingUser ? "Leave blank to keep current password" : "••••••••"}
                  value={form.password}
                  onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-rose-400 outline-none text-sm"
                />
              </div>

              {!editingUser && <div><label className="block text-sm font-semibold text-gray-700 mb-1">Repeat Password</label><input type="password" value={form.password_confirmation} onChange={(e) => setForm((prev) => ({ ...prev, password_confirmation: e.target.value }))} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm" /></div>}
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
                  : editingUser
                    ? "Save"
                    : "Save"}
              </button>
            </div>
          </form>
        </ModalDialog>
      )}

      {/* Delete Confirmation Modal */}
      {deletingUser && (
        <ConfirmDeleteModal
          title="Delete User Account"
          titleId="delete-school-user-modal-title"
          description={
            <>
              Are you sure you want to delete{" "}
              <span className="font-bold text-gray-800">&ldquo;{deletingUser.name}&rdquo;</span> (
              {deletingUser.role})? This action cannot be undone.
            </>
          }
          confirmLabel="Delete Account"
          isDeleting={isDeleting}
          onCancel={() => setDeletingUser(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
}
