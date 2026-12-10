import { useEffect, useMemo, useState } from "react";
import {
  createSchoolAdminRequest,
  createSchoolRequest,
  deleteSchoolAdminRequest,
  deleteSchoolRequest,
  fetchSchoolAdminsRequest,
  fetchSchoolsRequest,
  updateSchoolAdminRequest,
  updateSchoolRequest,
} from "../api/schools";
import { ConfirmDeleteModal, ModalDialog } from "./ModalDialog";

const blankSchool = { name: "", domain: "", status: "Active" };
const blankAdmin = { first_name: "", last_name: "", username: "", password: "", password_confirmation: "", status: "Active" };

export default function SystemAdminSchoolAdmins() {
  const [schools, setSchools] = useState([]);
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adminsLoading, setAdminsLoading] = useState(false);
  const [schoolSearch, setSchoolSearch] = useState("");
  const [schoolStatusFilter, setSchoolStatusFilter] = useState("All");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [schoolDialog, setSchoolDialog] = useState(false);
  const [editingSchool, setEditingSchool] = useState(null);
  const [schoolForm, setSchoolForm] = useState(blankSchool);
  const [adminDialog, setAdminDialog] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [adminForm, setAdminForm] = useState(blankAdmin);
  const [busy, setBusy] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    let active = true;
    fetchSchoolsRequest()
      .then((items) => active && setSchools(items))
      .catch((err) => active && setError(err.message || "Failed to load school folders."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const openSchool = async (school) => {
    setSelectedSchool(school);
    setAdminsLoading(true);
    setError("");
    try { setAdmins(await fetchSchoolAdminsRequest(school.id)); }
    catch (err) { setError(err.message || "Failed to load School Administrators."); }
    finally { setAdminsLoading(false); }
  };

  const openCreateSchool = () => { setEditingSchool(null); setSchoolForm(blankSchool); setSchoolDialog(true); setError(""); };
  const openEditSchool = (school) => { setEditingSchool(school); setSchoolForm({ name: school.name, domain: `@${school.domain}`, status: school.status || "Active" }); setSchoolDialog(true); setError(""); };
  const openCreateAdmin = () => { setEditingAdmin(null); setAdminForm(blankAdmin); setAdminDialog(true); setError(""); };
  const openEditAdmin = (admin) => {
    setEditingAdmin(admin);
    setAdminForm({ ...blankAdmin, first_name: admin.name.split(" ")[0] || "", last_name: admin.name.split(" ").slice(1).join(" "), username: admin.email.split("@")[0], status: admin.status || "Active" });
    setAdminDialog(true); setError("");
  };

  const saveSchool = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    const payload = { name: schoolForm.name.trim(), domain: schoolForm.domain.trim().replace(/^@+/, ""), status: schoolForm.status };
    try {
      const school = editingSchool ? await updateSchoolRequest(editingSchool.id, payload) : await createSchoolRequest(payload);
      setSchools((items) => editingSchool ? items.map((item) => item.id === school.id ? { ...item, ...school } : item) : [...items, school].sort((a, b) => a.name.localeCompare(b.name)));
      if (selectedSchool?.id === school.id) setSelectedSchool((item) => ({ ...item, ...school }));
      setSchoolDialog(false); setNotice(editingSchool ? "School folder updated." : "School folder created.");
    } catch (err) { setError(err.message || "Unable to save school folder."); }
    finally { setBusy(false); }
  };

  const saveAdmin = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    if (!adminForm.first_name.trim() || !adminForm.last_name.trim() || !adminForm.username.trim()) { setError("First name, last name, and username are required."); setBusy(false); return; }
    if (!editingAdmin && (!adminForm.password || adminForm.password !== adminForm.password_confirmation)) { setError("Enter a password and confirm it."); setBusy(false); return; }
    const payload = { ...adminForm, name: `${adminForm.first_name.trim()} ${adminForm.last_name.trim()}` };
    try {
      if (editingAdmin) {
        const saved = await updateSchoolAdminRequest(selectedSchool.id, editingAdmin.id, payload);
        setAdmins((items) => items.map((item) => item.id === saved.id ? saved : item));
      } else {
        const saved = await createSchoolAdminRequest(selectedSchool.id, payload);
        setAdmins((items) => [saved, ...items]);
        setSchools((items) => items.map((school) => school.id === selectedSchool.id ? { ...school, school_admins_count: Number(school.school_admins_count || 0) + 1 } : school));
      }
      setAdminDialog(false); setNotice(editingAdmin ? "School Administrator updated." : "School Administrator added.");
    } catch (err) { setError(err.message || "Unable to save School Administrator."); }
    finally { setBusy(false); }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setBusy(true); setError("");
    try {
      if (pendingDelete.type === "school") {
        await deleteSchoolRequest(pendingDelete.item.id);
        setSchools((items) => items.filter((school) => school.id !== pendingDelete.item.id));
      } else {
        await deleteSchoolAdminRequest(selectedSchool.id, pendingDelete.item.id);
        setAdmins((items) => items.filter((admin) => admin.id !== pendingDelete.item.id));
        setSchools((items) => items.map((school) => school.id === selectedSchool.id ? { ...school, school_admins_count: Math.max(0, Number(school.school_admins_count || 0) - 1) } : school));
      }
      setPendingDelete(null); setNotice("Deleted successfully.");
    } catch (err) { setError(err.message || "Unable to delete this record."); setPendingDelete(null); }
    finally { setBusy(false); }
  };

  const sortedAdmins = useMemo(() => admins, [admins]);
  const filteredSchools = useMemo(() => {
    const query = schoolSearch.trim().toLowerCase();
    const domainQuery = query.replace(/^@+/, "");
    return schools.filter((school) => {
      const status = school.status || "Active";
      if (schoolStatusFilter !== "All" && status !== schoolStatusFilter) return false;
      return !query || school.name.toLowerCase().includes(query) || school.domain.toLowerCase().includes(domainQuery);
    });
  }, [schools, schoolSearch, schoolStatusFilter]);
  const fieldClass = "mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#0099D8] focus:ring-2 focus:ring-[#0099D8]/20";
  const actionButton = "rounded-lg px-3 py-2 text-sm font-semibold transition-colors";

  return (
    <section className="mx-auto max-w-7xl p-5 sm:p-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          {selectedSchool && <div className="mb-2 text-sm font-medium"><button className="text-[#0077B6] hover:underline" onClick={() => { setSelectedSchool(null); setError(""); }}>Manage Schools</button><span className="mx-2 text-slate-400">/</span><span className="text-slate-500">{selectedSchool.name}</span></div>}
          <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">Manage Schools</h1>
          <p className="mt-1 text-sm text-slate-500">Create school folders and manage School Administrator accounts per campus.</p>
        </div>
        {selectedSchool ? <button onClick={openCreateAdmin} className="rounded-lg bg-[#0099D8] px-5 py-2.5 font-semibold text-white shadow-sm hover:bg-[#007EB5]">+ Add School Admin</button> : <button onClick={openCreateSchool} className="rounded-lg bg-[#0099D8] px-5 py-2.5 font-semibold text-white shadow-sm hover:bg-[#007EB5]">+ Create School</button>}
      </div>

      {notice && <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}<button className="float-right font-bold" onClick={() => setNotice("")}>×</button></div>}
      {error && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}<button className="float-right font-bold" onClick={() => setError("")}>×</button></div>}

      {!selectedSchool && <div className="mb-4 flex flex-col items-stretch gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:flex-row sm:items-center">
        <label className="relative min-w-0 flex-1">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"><circle cx="10.8" cy="10.8" r="6.3" stroke="currentColor" strokeWidth="1.8"/><path d="m15.5 15.5 4.2 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
          <input type="search" value={schoolSearch} onChange={(event) => setSchoolSearch(event.target.value)} placeholder="Search schools by name or domain..." aria-label="Search schools by name or domain" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-[#0099D8] focus:bg-white focus:ring-2 focus:ring-[#0099D8]/15" />
        </label>
        <select value={schoolStatusFilter} onChange={(event) => setSchoolStatusFilter(event.target.value)} aria-label="Filter schools by status" className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-[#0099D8] focus:ring-2 focus:ring-[#0099D8]/15">
          <option value="All">All Status</option><option value="Active">Active</option><option value="Inactive">Inactive</option>
        </select>
        <span className="whitespace-nowrap rounded-full bg-slate-100 px-3 py-2 text-center text-xs font-semibold text-slate-600">{filteredSchools.length} {filteredSchools.length === 1 ? "school" : "schools"}</span>
      </div>}

      {!selectedSchool ? (
        loading ? <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500">Loading school folders…</div> : filteredSchools.length ? (
          <div className="flex flex-col gap-3">
            {filteredSchools.map((school) => <article key={school.id} role="button" tabIndex={0} aria-label={`Open ${school.name} school folder`} onClick={() => openSchool(school)} onKeyDown={(event) => { if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); openSchool(school); } }} className="flex cursor-pointer flex-col items-stretch justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm transition-all hover:border-[#0099D8] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0099D8]/40 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-4 text-left">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-50 p-3 text-[#0099D8]">🏫</div>
                <div className="min-w-0"><div className="flex flex-wrap items-center gap-2.5"><h2 className="text-base font-bold text-slate-900">{school.name}</h2>
                <span className="inline-flex rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-[#0099D8]">@{school.domain}</span></div>
                <p className="mt-1.5 text-sm text-slate-500">{school.school_admins_count || 0} School Admin{school.school_admins_count === 1 ? "" : "s"}</p></div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 sm:shrink-0 sm:justify-end"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${school.status === "Inactive" ? "bg-slate-100 text-slate-600" : "bg-emerald-50 text-emerald-700"}`}>{school.status || "Active"}</span>
                <button type="button" onClick={(event) => { event.stopPropagation(); openEditSchool(school); }} className={`${actionButton} text-[#0077B6] hover:bg-sky-50`}>Edit folder</button>
                <button type="button" onClick={(event) => { event.stopPropagation(); setPendingDelete({ type: "school", item: school }); }} className={`${actionButton} text-[#DC2626] hover:bg-red-50`}>Delete</button><span aria-hidden="true" className="pl-1 text-3xl leading-none text-slate-300">&rsaquo;</span>
              </div>
            </article>)}
          </div>
        ) : schoolSearch.trim() ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">No schools found matching your search.</div> : schools.length ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">No schools match the selected status.</div> : <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">No school folders yet. Create a school to get started.</div>
      ) : <>
        <div className="mb-5 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="text-xl font-bold text-slate-800">{selectedSchool.name}</h2><span className="mt-1 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">@{selectedSchool.domain} · Locked school domain</span></div>
          <div className="text-sm font-medium text-slate-500">{admins.length} School Admin{admins.length === 1 ? "" : "s"}</div>
        </div>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {adminsLoading ? <div className="p-12 text-center text-sm text-slate-500">Loading administrators…</div> : <div className="overflow-x-auto">
            <table className="w-full border-t-2 border-[#0099D8] text-left">
              <thead className="bg-slate-50"><tr>{["Full Name", "Username / Email", "Status", "Updated", "Actions"].map((label) => <th key={label} className="px-5 py-3 text-xs font-bold uppercase tracking-wide text-slate-600">{label}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">
                {sortedAdmins.map((admin) => <tr key={admin.id} className="hover:bg-slate-50/70"><td className="px-5 py-4 text-sm font-semibold text-slate-800">{admin.name}</td><td className="px-5 py-4 text-sm text-slate-600">{admin.email}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${admin.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{admin.status}</span></td><td className="px-5 py-4 text-xs text-slate-500">{admin.updated_at || "—"}</td><td className="px-5 py-4 text-right"><button onClick={() => openEditAdmin(admin)} className="mr-3 text-sm font-semibold text-[#0077B6] hover:underline">Edit</button><button onClick={() => setPendingDelete({ type: "admin", item: admin })} className="text-sm font-semibold text-red-600 hover:underline">Delete</button></td></tr>)}
                {!sortedAdmins.length && <tr><td colSpan="5" className="px-5 py-12 text-center text-sm text-slate-500">No School Administrator accounts in this folder yet.</td></tr>}
              </tbody>
            </table>
          </div>}
        </div>
      </>}

      {schoolDialog && <ModalDialog title={editingSchool ? "Edit School Folder" : "Create School Folder"} subtitle="Register the campus name and its official email domain." titleId="school-folder-title" onClose={() => setSchoolDialog(false)} disabled={busy} maxWidthClass="max-w-lg"><form onSubmit={saveSchool} className="p-6 space-y-4">
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <label className="block text-sm font-semibold text-slate-700">School Name<input required value={schoolForm.name} onChange={(e) => setSchoolForm((v) => ({ ...v, name: e.target.value }))} className={fieldClass} placeholder="Miraculous Medal School" /></label>
        <label className="block text-sm font-semibold text-slate-700">Official School Email Domain<div className="mt-1 flex overflow-hidden rounded-lg border border-slate-300 focus-within:border-[#0099D8] focus-within:ring-2 focus-within:ring-[#0099D8]/20"><span className="bg-slate-100 px-3 py-2.5 text-sm text-slate-500">@</span><input required value={schoolForm.domain.replace(/^@/, "")} onChange={(e) => setSchoolForm((v) => ({ ...v, domain: e.target.value.replace(/^@+/, "") }))} className="min-w-0 flex-1 px-3 py-2.5 text-sm outline-none" placeholder="mms.edu.ph" /></div></label>
        {editingSchool && <label className="block text-sm font-semibold text-slate-700">School Status<select value={schoolForm.status} onChange={(e) => setSchoolForm((v) => ({ ...v, status: e.target.value }))} className={fieldClass}><option>Active</option><option>Inactive</option></select></label>}
        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4"><button type="button" onClick={() => setSchoolDialog(false)} className="rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200">Cancel</button><button disabled={busy} className="rounded-lg bg-[#0099D8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#007EB5]">{busy ? "Saving…" : "Save"}</button></div>
      </form></ModalDialog>}

      {adminDialog && <ModalDialog title={editingAdmin ? "Edit School Admin" : "Add School Admin"} subtitle={`Provision an account for ${selectedSchool.name}.`} titleId="school-admin-folder-title" onClose={() => setAdminDialog(false)} disabled={busy} maxWidthClass="max-w-lg"><form onSubmit={saveAdmin} className="p-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-semibold text-slate-700">First Name<input required value={adminForm.first_name} onChange={(e) => setAdminForm((v) => ({ ...v, first_name: e.target.value }))} className={fieldClass} /></label><label className="block text-sm font-semibold text-slate-700">Last Name<input required value={adminForm.last_name} onChange={(e) => setAdminForm((v) => ({ ...v, last_name: e.target.value }))} className={fieldClass} /></label></div>
        <label className="block text-sm font-semibold text-slate-700">Username<div className="mt-1 flex overflow-hidden rounded-lg border border-slate-300 focus-within:border-[#0099D8] focus-within:ring-2 focus-within:ring-[#0099D8]/20"><input required value={adminForm.username} onChange={(e) => setAdminForm((v) => ({ ...v, username: e.target.value.split("@")[0] }))} className="min-w-0 flex-1 px-3.5 py-2.5 text-sm outline-none" placeholder="antonschooladmin" /><span className="bg-slate-100 px-3 py-2.5 text-sm text-slate-600">@{selectedSchool.domain}</span></div></label>
        {editingAdmin && <label className="block text-sm font-semibold text-slate-700">Status<select value={adminForm.status} onChange={(e) => setAdminForm((v) => ({ ...v, status: e.target.value }))} className={fieldClass}><option>Active</option><option>Inactive</option></select></label>}
        <label className="block text-sm font-semibold text-slate-700">Password{editingAdmin ? " (optional)" : ""}<input type="password" required={!editingAdmin} value={adminForm.password} onChange={(e) => setAdminForm((v) => ({ ...v, password: e.target.value }))} className={fieldClass} /></label>
        {!editingAdmin && <label className="block text-sm font-semibold text-slate-700">Repeat Password<input type="password" required value={adminForm.password_confirmation} onChange={(e) => setAdminForm((v) => ({ ...v, password_confirmation: e.target.value }))} className={fieldClass} /></label>}
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4"><button type="button" onClick={() => setAdminDialog(false)} className="rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200">Cancel</button><button disabled={busy} className="rounded-lg bg-[#0099D8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#007EB5]">{busy ? "Saving…" : "Save"}</button></div>
      </form></ModalDialog>}

      {pendingDelete && <ConfirmDeleteModal title={pendingDelete.type === "school" ? "Delete School Folder" : "Delete School Admin"} titleId="delete-school-folder-confirm" description={pendingDelete.type === "school" ? <>Delete <strong>{pendingDelete.item.name}</strong>? Folders with accounts or classes cannot be deleted.</> : <>Delete <strong>{pendingDelete.item.name}</strong> from {selectedSchool.name}?</>} confirmLabel="Delete" isDeleting={busy} onCancel={() => setPendingDelete(null)} onConfirm={confirmDelete} />}
    </section>
  );
}
