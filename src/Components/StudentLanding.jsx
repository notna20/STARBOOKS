import { useEffect, useState } from "react";
import { fetchStudentClassesRequest } from "../api/studentClasses";
import { getClassTheme } from "../constants/classCardThemes";
import { useAuth } from "../auth/useAuth";

export default function StudentLanding({ onSelectSubject }) {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchStudentClassesRequest()
      .then((items) => active && setClasses(items.filter((item) => Number(item.school_id) === Number(user?.schoolId))))
      .catch((err) => active && setError(err.message || "Could not load your enrolled classes."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [user?.schoolId]);

  return (
    <section className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-rose-600">Your learning space</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Classes</h1>
          <p className="mt-2 text-sm text-slate-500">Open an enrolled class to view announcements, modules, and assignments.</p>
        </div>
      </div>
      {error && <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>}
      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3" aria-label="Loading classes">
          {[0, 1, 2].map((item) => <div key={item} className="h-48 animate-pulse rounded-2xl bg-white shadow-sm" />)}
        </div>
      ) : classes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-2xl">🏫</span>
          <h2 className="text-lg font-bold text-slate-800">No classes found</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">You are not enrolled in any classes yet.</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {classes.map((classItem) => (
            <article key={classItem.id} className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-rose-200 hover:shadow-xl hover:shadow-slate-900/5">
              <button type="button" onClick={() => onSelectSubject(classItem)} className="block w-full text-left">
                <div className={`relative overflow-hidden px-6 pb-6 pt-16 text-white ${getClassTheme(classItem.theme_id).gradient}`}>
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-slate-950/10" />
                  <span className="absolute -right-4 -top-10 text-8xl opacity-[0.12]">✦</span>
                  <span className="relative text-xs font-bold uppercase tracking-[0.16em] text-white/75">Enrolled class</span>
                  <h2 className="relative mt-3 line-clamp-2 text-2xl font-extrabold drop-shadow-sm">{classItem.class_name}</h2>
                  <p className="relative mt-3 text-sm font-medium text-white/80">{classItem.teacher_name || "Teacher-led classroom"}</p>
                </div>
                <div className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0 text-xs font-medium text-slate-500">
                    <p>{classItem.modules_count ?? 0} modules · {classItem.announcements_count ?? 0} posts</p>
                    {classItem.section_name && <p className="mt-1 truncate">{classItem.section_name}</p>}
                  </div>
                  <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-500 transition group-hover:bg-rose-50 group-hover:text-rose-600">→</span>
                </div>
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
