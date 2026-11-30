import { useMemo, useState } from "react";
import { submitStudentAssignmentRequest } from "../api/assignmentSubmissions";

const FILTERS = ["Assigned / Upcoming", "Past Due", "Completed"];
function isPastDue(item) { return Boolean(item.due_date && new Date(item.due_date) < new Date()); }
function dueLabel(value) { return value ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "No due date"; }
function statusFor(item) { return item.submission_status ?? item.submission?.status ?? (item.submission ? "graded" : "not_submitted"); }

export default function AssignmentSubmissionList({ assignments, onSubmitted }) {
  const [filter, setFilter] = useState(FILTERS[0]);
  const [active, setActive] = useState(null);
  const [viewOnly, setViewOnly] = useState(false);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const visible = useMemo(() => assignments.filter((item) => {
    const complete = statusFor(item) !== "not_submitted";
    if (filter === "Completed") return complete;
    if (filter === "Past Due") return !complete && isPastDue(item);
    return !complete && !isPastDue(item);
  }), [assignments, filter]);

  function openAssignment(item, readOnly = false) {
    setActive(item);
    setViewOnly(readOnly);
    setAnswers({});
    setError("");
  }

  async function submit() {
    setSaving(true); setError("");
    try {
      const result = await submitStudentAssignmentRequest(active.id, active.questions.map((question) => ({ question_id: question.id, ...(answers[question.id] ?? {}) })));
      await onSubmitted(active.id, result);
      setActive(null);
    } catch (err) { setError(err.message || "Could not submit your answers."); }
    finally { setSaving(false); }
  }

  return <section className="space-y-4" aria-labelledby="assignment-submission-title">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 id="assignment-submission-title" className="text-lg font-extrabold text-slate-900">Assignments & quizzes</h2><p className="mt-1 text-sm text-slate-500">Work assigned to this class only.</p></div><nav aria-label="Filter assignments" className="flex gap-1 rounded-xl bg-slate-100 p-1">{FILTERS.map((name) => <button key={name} type="button" onClick={() => setFilter(name)} className={`rounded-lg px-3 py-2 text-xs font-bold ${filter === name ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>{name}</button>)}</nav></div>
    {!visible.length ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center"><p className="text-sm font-semibold text-slate-700">{assignments.length ? `No ${filter.toLowerCase()} assignments.` : "No assignments have been published for this class yet."}</p></div> : <div className="grid gap-3">{visible.map((item) => {
      const status = statusFor(item);
      const score = item.submission ?? {};
      return <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"><div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold text-slate-900">{item.title}</h3><span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold uppercase text-indigo-700">{item.type === "quiz" ? "Quiz" : "Assignment"}</span></div><p className="mt-1 line-clamp-2 text-sm text-slate-600">{item.description || "No description provided."}</p><p className="mt-2 text-xs text-slate-500">Due {dueLabel(item.due_date)} · {item.question_count ?? item.questions?.length ?? 0} items · {item.max_score ?? 0} points</p><div className="mt-3">{status === "not_submitted" ? <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">Not Submitted</span> : status === "submitted_pending_review" || score.raw_score == null ? <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">Submitted (Pending Review)</span> : <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">Graded · {score.raw_score} / {item.max_score} ({Number(score.converted_score ?? (score.raw_score / Math.max(Number(item.max_score), 1) * 100)).toFixed(2)} / 100)</span>}</div></div><div className="flex shrink-0 gap-2">{status === "not_submitted" ? <button type="button" onClick={() => openAssignment(item)} className="rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-800">Start</button> : <button type="button" onClick={() => openAssignment(item, true)} className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-bold text-indigo-700 hover:bg-indigo-100">View submission</button>}</div></div></article>;
    })}</div>}
    {active && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 sm:p-6"><section role="dialog" aria-modal="true" aria-labelledby="student-assignment-title" className="max-h-[95vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8 lg:p-10"><div className="flex items-start justify-between"><div><p className="text-xs font-bold uppercase tracking-wide text-indigo-600">{viewOnly ? "Your submission" : active.type === "quiz" ? "Quiz" : "Assignment"} · {active.max_score} points</p><h2 id="student-assignment-title" className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">{active.title}</h2><p className="mt-1 text-sm text-slate-500">Due {dueLabel(active.due_date)}</p></div><button type="button" onClick={() => setActive(null)} aria-label="Close" className="rounded-lg p-2 text-xl text-slate-500 hover:bg-slate-100">×</button></div>{active.description && <p className="mt-6 whitespace-pre-wrap rounded-xl bg-slate-50 p-5 text-sm leading-6 text-slate-700">{active.description}</p>}{error && <p role="alert" className="mt-5 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<div className="mt-6 space-y-6">{(active.questions ?? []).map((question, index) => <fieldset key={question.id} className="rounded-xl border border-slate-200 p-5 sm:p-6"><legend className="px-1 text-base font-bold text-slate-900">{index + 1}. {question.question_text} <span className="font-normal text-slate-500">({question.points} pt)</span></legend>{viewOnly ? <div className="mt-3 rounded-lg bg-slate-50 p-4 text-sm text-slate-700">{question.question_type === "essay" ? <p className="whitespace-pre-wrap">{question.answer?.essay_answer || "No answer provided."}</p> : <p>{question.answer?.selected_option === null || question.answer?.selected_option === undefined ? "No answer provided." : question.options?.[question.answer.selected_option] ?? "Answer recorded."}</p>}</div> : question.question_type === "essay" ? <textarea rows={6} value={answers[question.id]?.essay_answer ?? ""} onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: { essay_answer: event.target.value } }))} placeholder="Type your answer" className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-3 text-sm"/> : <div className="mt-3 space-y-3">{(question.options ?? []).map((option, optionIndex) => <label key={optionIndex} className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-4 text-sm hover:bg-slate-50"><input type="radio" name={`question-${question.id}`} checked={answers[question.id]?.selected_option === optionIndex} onChange={() => setAnswers((current) => ({ ...current, [question.id]: { selected_option: optionIndex } }))}/>{option}</label>)}</div>}</fieldset>)}</div><div className="mt-8 flex justify-end gap-2"><button type="button" onClick={() => setActive(null)} className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600">Close</button>{!viewOnly && <button type="button" disabled={saving} onClick={submit} className="rounded-lg bg-indigo-700 px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{saving ? "Submitting…" : "Submit"}</button>}</div></section></div>}
  </section>;
}
