import { useEffect, useMemo, useState } from "react";
import {
  createTeacherGradeAssignmentRequest,
  fetchTeacherClassGradesRequest,
  saveTeacherStudentGradesRequest,
} from "../api/teacherClasses";

const SORT_FIELDS = [
  { key: "due_date", label: "Due date" },
  { key: "title", label: "Assignment" },
  { key: "submission_status", label: "Status" },
  { key: "raw_score", label: "Grade" },
];

function averageLabel(value) {
  return value === null || value === undefined ? "—" : `${Number(value).toFixed(2)}%`;
}

export default function TeacherGrades({ classId, enrolledStudents = [] }) {
  const [gradebook, setGradebook] = useState({ assignments: [], students: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [studentId, setStudentId] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [sort, setSort] = useState({ key: "due_date", direction: "asc" });
  const [assignmentFormOpen, setAssignmentFormOpen] = useState(false);
  const [assignmentDraft, setAssignmentDraft] = useState({ title: "", kind: "assignment", max_score: "", due_date: "" });

  async function refreshGradebook() {
    const result = await fetchTeacherClassGradesRequest(classId);
    setGradebook(result);
    return result;
  }

  useEffect(() => {
    let active = true;
    fetchTeacherClassGradesRequest(classId)
      .then((result) => active && setGradebook(result))
      .catch((err) => active && setError(err instanceof Error ? err.message : "Could not load grades."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [classId]);

  const roster = useMemo(() => enrolledStudents.map((enrolledStudent) => {
    const gradebookStudent = gradebook.students.find((student) => String(student.id) === String(enrolledStudent.id));
    return {
      ...enrolledStudent,
      ...gradebookStudent,
      grades: gradebookStudent?.grades ?? gradebook.assignments.map((assignment) => ({
        assignment_id: assignment.id,
        raw_score: null,
        converted_score: 0,
        submission_status: "not_submitted",
      })),
    };
  }), [enrolledStudents, gradebook.assignments, gradebook.students]);
  const selectedStudent = roster.find((student) => String(student.id) === String(studentId));
  const filteredStudents = useMemo(() => {
    const search = query.trim().toLowerCase();
    return roster.filter((student) => !search || [student.name, student.username, student.email]
      .filter(Boolean).some((value) => value.toLowerCase().includes(search)));
  }, [roster, query]);

  const sortedAssignments = useMemo(() => [...gradebook.assignments].sort((a, b) => {
    const leftDraft = drafts[a.id] || {};
    const rightDraft = drafts[b.id] || {};
    const left = sort.key === "submission_status"
      ? leftDraft.submission_status
      : sort.key === "raw_score"
        ? leftDraft.raw_score
        : a[sort.key];
    const right = sort.key === "submission_status"
      ? rightDraft.submission_status
      : sort.key === "raw_score"
        ? rightDraft.raw_score
        : b[sort.key];
    const comparison = sort.key === "raw_score"
      ? (Number(left ?? -1) - Number(right ?? -1))
      : String(left ?? "").localeCompare(String(right ?? ""), undefined, { numeric: true });
    return sort.direction === "asc" ? comparison : -comparison;
  }), [gradebook.assignments, drafts, sort]);

  function openStudent(student) {
    setStudentId(student.id);
    setDrafts(Object.fromEntries(student.grades.map((grade) => [grade.assignment_id, {
      raw_score: grade.raw_score === null ? "" : String(grade.raw_score),
      submission_status: grade.submission_status,
    }])));
    setSort({ key: "due_date", direction: "asc" });
    setError("");
  }

  function updateDraft(assignmentId, field, value) {
    setDrafts((current) => ({
      ...current,
      [assignmentId]: { ...current[assignmentId], [field]: value },
    }));
  }

  function toggleSort(key) {
    setSort((current) => ({ key, direction: current.key === key && current.direction === "asc" ? "desc" : "asc" }));
  }

  async function createAssignment(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await createTeacherGradeAssignmentRequest(classId, {
        ...assignmentDraft,
        max_score: Number(assignmentDraft.max_score),
      });
      await refreshGradebook();
      setAssignmentDraft({ title: "", kind: "assignment", max_score: "", due_date: "" });
      setAssignmentFormOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create this assignment.");
    } finally {
      setSaving(false);
    }
  }

  async function saveGrades() {
    if (!selectedStudent) return;
    setError("");
    let grades;
    try {
      grades = gradebook.assignments.map((assignment) => {
      const draft = drafts[assignment.id] || { raw_score: "", submission_status: "not_submitted" };
      const raw = draft.raw_score.trim() === "" ? null : Number(draft.raw_score);
      if (raw !== null && (!Number.isFinite(raw) || raw < 0 || raw > Number(assignment.max_score))) {
        throw new Error(`Enter a score from 0 to ${assignment.max_score} for “${assignment.title}”.`);
      }
      return { assignment_id: assignment.id, raw_score: raw, submission_status: draft.submission_status };
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Check the entered scores.");
      return;
    }

    setSaving(true);
    try {
      await saveTeacherStudentGradesRequest(classId, selectedStudent.id, grades);
      const refreshed = await refreshGradebook();
      const savedStudent = refreshed.students.find((student) => String(student.id) === String(selectedStudent.id));
      if (savedStudent) setDrafts(Object.fromEntries(savedStudent.grades.map((grade) => [grade.assignment_id, {
        raw_score: grade.raw_score === null ? "" : String(grade.raw_score),
        submission_status: grade.submission_status,
      }])));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save these grades.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Loading class grades…</div>;

  if (selectedStudent) {
    const submittedCount = selectedStudent.submitted_count;
    return <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button onClick={() => { setStudentId(null); setError(""); }} className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:text-indigo-900">← Back to Students</button>
          <h2 className="text-2xl font-extrabold text-slate-900">{selectedStudent.name || selectedStudent.username}</h2>
          <p className="mt-1 text-sm text-slate-500">{selectedStudent.username} · {submittedCount} of {gradebook.assignments.length} submitted</p>
        </div>
        <div className="min-w-48 rounded-2xl border border-indigo-100 bg-linear-to-br from-indigo-50 to-white px-5 py-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Overall average</p>
          <p className="mt-1 text-3xl font-extrabold text-slate-900">{averageLabel(selectedStudent.overall_average)}</p>
          <button type="button" disabled={saving} onClick={saveGrades} className="mt-3 w-full rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-800 disabled:opacity-50">{saving ? "Computing…" : "Compute Grades"}</button>
        </div>
      </div>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div><h3 className="font-extrabold text-slate-900">Grade sheet</h3><p className="mt-1 text-xs text-slate-500">Enter scores and submission status; grades are normalized to 100 points.</p></div>
          <button onClick={() => setAssignmentFormOpen((open) => !open)} className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">{assignmentFormOpen ? "Close" : "+ Add assignment"}</button>
        </div>

        {assignmentFormOpen && <form onSubmit={createAssignment} className="grid gap-3 border-b border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-5">
          <input aria-label="Assignment title" required maxLength={255} value={assignmentDraft.title} onChange={(event) => setAssignmentDraft((current) => ({ ...current, title: event.target.value }))} placeholder="Assignment title" className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <select aria-label="Assignment type" value={assignmentDraft.kind} onChange={(event) => setAssignmentDraft((current) => ({ ...current, kind: event.target.value }))} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"><option value="assignment">Assignment</option><option value="quiz">Quiz</option><option value="activity">Activity</option></select>
          <input aria-label="Total points or items" type="number" min="0.01" step="0.01" required value={assignmentDraft.max_score} onChange={(event) => setAssignmentDraft((current) => ({ ...current, max_score: event.target.value }))} placeholder="Total points/items" className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <input aria-label="Due date" type="date" value={assignmentDraft.due_date} onChange={(event) => setAssignmentDraft((current) => ({ ...current, due_date: event.target.value }))} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" />
          <button disabled={saving} className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-800 disabled:opacity-50">{saving ? "Adding…" : "Add to gradebook"}</button>
        </form>}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-t-2 border-[#0099D8] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{SORT_FIELDS.map((field) => <th key={field.key} scope="col" className="px-4 py-3"><button type="button" onClick={() => toggleSort(field.key)} className="font-bold hover:text-indigo-700">{field.label}{sort.key === field.key ? (sort.direction === "asc" ? " ↑" : " ↓") : " ↕"}</button></th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">{sortedAssignments.length === 0 ? <tr><td colSpan={4} className="px-4 py-12 text-center text-slate-500">No assignments in this gradebook yet. Add one above to begin.</td></tr> : sortedAssignments.map((assignment) => {
              const draft = drafts[assignment.id] || { raw_score: "", submission_status: "not_submitted" };
              const raw = draft.raw_score.trim() === "" ? null : Number(draft.raw_score);
              const converted = raw !== null && Number.isFinite(raw) ? ((raw / Number(assignment.max_score)) * 100).toFixed(2) : "0.00";
              return <tr key={assignment.id} className="hover:bg-slate-50/70">
                <td className="whitespace-nowrap px-4 py-4 text-slate-600">{assignment.due_date || "No due date"}</td>
                <td className="px-4 py-4"><p className="font-bold text-slate-800">{assignment.title}</p><p className="mt-0.5 text-xs capitalize text-slate-500">{assignment.kind} · {assignment.max_score} points/items</p></td>
                <td className="px-4 py-4"><select aria-label={`Submission status for ${assignment.title}`} value={draft.submission_status} onChange={(event) => updateDraft(assignment.id, "submission_status", event.target.value)} className={`rounded-full border-0 px-3 py-1.5 text-xs font-bold focus:ring-2 focus:ring-indigo-300 ${draft.submission_status === "submitted" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}><option value="submitted">Submitted</option><option value="not_submitted">Not submitted</option></select></td>
                <td className="px-4 py-4"><div className="flex flex-wrap items-center gap-2"><div className="flex items-center gap-2"><input aria-label={`Score for ${assignment.title}`} type="number" min="0" max={assignment.max_score} step="0.01" value={draft.raw_score} onChange={(event) => updateDraft(assignment.id, "raw_score", event.target.value)} className="w-20 rounded-lg border border-slate-200 px-2.5 py-2 text-center font-semibold text-slate-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100" /><span className="text-slate-500">/ {assignment.max_score}</span></div><span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">{converted} / 100</span></div></td>
              </tr>;
            })}</tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4"><p className="text-xs text-slate-500">Unsubmitted assignments without a score count as 0 in the average.</p><button type="button" disabled={saving} onClick={() => { try { saveGrades(); } catch (err) { setError(err.message); } }} className="rounded-lg bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-800 disabled:opacity-50">{saving ? "Saving…" : "Save"}</button></div>
      </div>
    </section>;
  }

  return <section className="teacher-grade-roster rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4"><div><h2 className="text-lg font-extrabold text-slate-900">Class grades</h2><p className="mt-1 text-sm text-slate-500">Select a student to open their individual grade sheet.</p></div><label className="w-full sm:w-72"><span className="sr-only">Search enrolled students</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or username…" className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" /></label></div>
    {error && <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
    <div className="overflow-x-auto"><table className="w-full min-w-[520px] border-t-2 border-[#0099D8] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">Average Grade</th></tr></thead><tbody className="divide-y divide-slate-100">{filteredStudents.length === 0 ? <tr><td colSpan={2} className="px-4 py-12 text-center text-slate-500">{roster.length ? "No students match your search." : "No students are enrolled in this class yet."}</td></tr> : filteredStudents.map((student) => <tr key={student.id} role="button" tabIndex={0} onClick={() => openStudent(student)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openStudent(student); } }} className="cursor-pointer transition hover:bg-indigo-50/50 focus:bg-indigo-50/50 focus:outline-none"><td className="px-4 py-4"><p className="font-bold text-slate-800">{student.name || student.username || student.email}</p><p className="mt-0.5 text-xs text-slate-500">{student.username || student.email}</p></td><td className="px-4 py-4"><span className={`font-bold ${student.overall_average == null ? "text-slate-400" : "text-indigo-700"}`}>{averageLabel(student.overall_average)}</span></td></tr>)}</tbody></table></div>
  </section>;
}
