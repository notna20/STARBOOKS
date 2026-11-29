import { useEffect, useState } from "react";
import { fetchStudentClassesRequest } from "../api/studentClasses";

export default function StudentLanding({ onSelectSubject }) {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchStudentClassesRequest().then((items) => active && setClasses(items))
      .catch((err) => active && setError(err.message || "Could not load your enrolled classes."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  return <div className="min-h-full bg-gray-50 p-6 font-sans"><div className="mx-auto max-w-7xl">
    <div className="mb-8 flex flex-col justify-center rounded-xl bg-indigo-600 p-8 text-white shadow-sm"><h1 className="mb-2 text-3xl font-bold">My Classes</h1><p className="text-lg text-indigo-100">Open an enrolled class to view its learning space and assignments.</p></div>
    {error && <p role="alert" className="mb-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
    {loading ? <p className="rounded-xl bg-white p-8 text-center text-sm text-slate-500">Loading your classes…</p> : classes.length ? <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{classes.map((classItem) => <button key={classItem.id} type="button" onClick={() => onSelectSubject(classItem)} className="flex h-full items-center rounded-xl border border-gray-200 bg-white p-6 text-left shadow-sm transition hover:border-indigo-200 hover:shadow-md"><span className="mr-4 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-lg font-bold text-indigo-600">{classItem.class_name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span><span className="min-w-0 flex-1"><span className="block truncate text-lg font-bold text-gray-900">{classItem.class_name}</span><span className="mt-1 block text-xs text-slate-500">{classItem.modules_count ?? 0} modules · {classItem.announcements_count ?? 0} updates</span></span></button>)}</div> : <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-sm text-slate-500">You are not enrolled in any classes yet.</div>}
  </div></div>;
}
