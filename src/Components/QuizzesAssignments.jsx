import { useEffect, useState } from "react";
import { fetchStudentAssignmentsRequest } from "../api/studentAssignments";
import AssignmentSubmissionList from "./AssignmentSubmissionList";

export default function QuizzesAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchStudentAssignmentsRequest()
      .then((items) => active && setAssignments(items))
      .catch((err) => active && setError(err.message || "Could not load your assignments."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
      <div className="mb-8">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-rose-600">Your learning space</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Assignments & quizzes</h1>
        <p className="mt-2 text-sm text-slate-500">Work assigned by your enrolled classes.</p>
      </div>
      {error && <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>}
      {loading ? <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">Loading assignments…</div> : <AssignmentSubmissionList assignments={assignments} onSubmitted={(assignmentId, submission) => setAssignments((items) => items.map((item) => item.id === assignmentId ? { ...item, submission } : item))} />}
    </div>
  );
}
