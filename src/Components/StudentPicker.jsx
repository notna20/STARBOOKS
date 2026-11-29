import { useMemo, useState } from "react";

export default function StudentPicker({ students, selectedIds, onChange, emptyMessage = "No students found." }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return students;
    return students.filter((student) =>
      [student.name, student.email, student.username]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(search)),
    );
  }, [students, query]);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 bg-slate-50 p-3">
        <label className="sr-only" htmlFor="student-picker-search">Search students</label>
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">⌕</span>
          <input
            id="student-picker-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search students by name or email"
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
          />
        </div>
        <p className="mt-2 px-1 text-xs text-slate-500">
          {selectedIds.length} selected · {filtered.length} shown
        </p>
      </div>
      <div className="max-h-56 divide-y divide-slate-100 overflow-y-auto">
        {filtered.map((student) => {
          const selected = selectedIds.includes(student.id);
          return (
            <label key={student.id} className={`flex cursor-pointer items-center gap-3 px-4 py-3 transition ${selected ? "bg-rose-50/70" : "hover:bg-slate-50"}`}>
              <input
                type="checkbox"
                checked={selected}
                onChange={(event) => onChange(event.target.checked
                  ? [...selectedIds, student.id]
                  : selectedIds.filter((id) => id !== student.id))}
                className="h-4 w-4 accent-rose-600"
              />
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-rose-100 to-orange-100 text-sm font-bold text-rose-700">
                {(student.name || student.email || "S").charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-slate-800">{student.name || student.email}</span>
                <span className="block truncate text-xs text-slate-500">{student.email}</span>
              </span>
              {selected && <span className="text-xs font-semibold text-rose-600">Selected</span>}
            </label>
          );
        })}
        {filtered.length === 0 && <p className="px-4 py-8 text-center text-sm text-slate-500">{emptyMessage}</p>}
      </div>
    </div>
  );
}
