const STORAGE_KEY = "starbooks.assignments.mock.v1";

function readAssignments() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch { return []; }
}

function writeAssignments(assignments) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(assignments)); }
  catch { throw new Error("The browser could not save the local assignment draft."); }
}

export function getMockAssignments() { return readAssignments(); }

export function saveMockAssignment(id, payload) {
  const current = readAssignments();
  const assignment = { ...payload, id: id ?? `mock-${Date.now()}`, status: payload.status, class_name: payload.class_name ?? "Local preview class", updated_at: new Date().toISOString() };
  const next = id ? current.map((item) => String(item.id) === String(id) ? assignment : item) : [assignment, ...current];
  writeAssignments(next);
  return assignment;
}

export function saveMockSubmission(assignmentId, answers) {
  let result;
  const next = readAssignments().map((assignment) => {
    if (String(assignment.id) !== String(assignmentId)) return assignment;
    result = { id: `mock-submission-${Date.now()}`, status: "submitted", raw_score: null, answers };
    return { ...assignment, submission: result };
  });
  writeAssignments(next);
  if (!result) throw new Error("This assignment is not available in local preview mode.");
  return result;
}
