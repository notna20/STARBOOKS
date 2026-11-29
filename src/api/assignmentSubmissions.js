import { request } from "../auth/api";
import { saveMockSubmission } from "./assignmentMock";

const csrf = () => request("/sanctum/csrf-cookie");

export async function submitStudentAssignmentRequest(assignmentId, answers) {
  try {
    await csrf();
    const data = await request(`/api/student/assignments/${assignmentId}/submissions`, {
      method: "POST",
      body: JSON.stringify({ answers }),
    });
    return data.submission;
  } catch (error) {
    if (error.status) throw error;
    return saveMockSubmission(assignmentId, answers);
  }
}

export async function fetchAssignmentSubmissionsRequest(assignmentId) {
  const data = await request(`/api/teacher/assignments/${assignmentId}/submissions`);
  return data.submissions ?? [];
}

export async function gradeAssignmentSubmissionRequest(assignmentId, submissionId, scores) {
  await csrf();
  return request(`/api/teacher/assignments/${assignmentId}/submissions/${submissionId}/grade`, {
    method: "PUT",
    body: JSON.stringify({ scores }),
  });
}
