import { useEffect, useState } from "react";
import { fetchSystemAdminOverviewRequest } from "../api/systemAdminOverview";

function formatStorage(bytes = 0) {
  const value = Number(bytes) || 0;
  if (value <= 0) return "0 KB";
  if (value < 1024 * 1024) return `${Math.max(1, Math.round(value / 1024))} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

function formatActivityTime(value) {
  if (!value) return "Recently";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default function SystemAdminOverview() {
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchSystemAdminOverviewRequest()
      .then((data) => { if (active) setOverview(data); })
      .catch((err) => { if (active) setError(err instanceof Error ? err.message : "Could not load system overview."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  const stats = overview?.stats ?? {};
  const cards = [
    { label: "Provisioned Schools", value: stats.total_schools ?? 0, note: "Campuses with a provisioned School Admin", color: "border-[#0099D8]/30 text-[#0077B6]", icon: "⌂" },
    { label: "Teachers & Students", value: (stats.total_teachers ?? 0) + (stats.total_students ?? 0), note: `${stats.total_teachers ?? 0} teachers · ${stats.total_students ?? 0} students`, color: "border-[#F59E0B]/40 text-amber-700", icon: "♙" },
    { label: "Master Modules", value: stats.total_modules ?? 0, note: `${stats.approved_modules ?? 0} approved · ${stats.pending_modules ?? 0} pending`, color: "border-emerald-200 text-emerald-700", icon: "▤" },
    { label: "Estimated Cloud Storage Used", value: formatStorage(stats.storage_bytes), note: "Uploaded PDF and PPT/PPTX files", color: "border-slate-200 text-slate-700", icon: "▱" },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl p-4 sm:p-7">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0077B6]">DOST-STII administration</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">Overview</h1>
        <p className="mt-2 text-sm text-slate-500">Deployment health, master library and recent governance activity.</p>
      </div>

      {error && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <article key={card.label} className={`rounded-2xl border bg-white p-5 shadow-sm ${card.color}`}>
            <div className="flex items-center justify-between"><p className="text-sm font-semibold text-slate-500">{card.label}</p><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-xl font-extrabold">{card.icon}</span></div>
            <p className="mt-4 text-3xl font-extrabold text-slate-900">{isLoading ? "—" : card.value}</p>
            <p className="mt-1 text-xs text-slate-500">{card.note}</p>
          </article>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div><h2 className="font-bold text-slate-900">Recent System Activity</h2><p className="mt-1 text-xs text-slate-500">Governance and library actions, newest first.</p></div>
          <span className="rounded-full bg-[#0099D8]/10 px-3 py-1 text-xs font-bold text-[#0077B6]">Activity log</span>
        </div>
        {isLoading ? <p className="p-8 text-center text-sm text-slate-500">Loading activity…</p> : overview?.activities?.length ? (
          <ol className="divide-y divide-slate-100">
            {overview.activities.map((activity) => (
              <li key={activity.id} className="flex gap-3 px-5 py-4 sm:px-6">
                <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#0099D8] ring-4 ring-[#0099D8]/10" />
                <div className="min-w-0 flex-1"><p className="text-sm font-medium text-slate-800">{activity.message}</p><time className="mt-1 block text-xs text-slate-400" dateTime={activity.created_at}>{formatActivityTime(activity.created_at)}</time></div>
              </li>
            ))}
          </ol>
        ) : <p className="p-8 text-center text-sm text-slate-500">No system activity has been recorded yet.</p>}
      </section>
    </div>
  );
}
