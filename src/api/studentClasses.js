import { request } from "../auth/api";

const csrf = () => request("/sanctum/csrf-cookie");

export async function fetchStudentClassesRequest() {
  const data = await request("/api/student/classes");
  return data.classes ?? [];
}

export async function fetchStudentClassRequest(classId) {
  return request(`/api/student/classes/${classId}`);
}

export async function addStudentCommentRequest(announcementId, commentText) {
  await csrf();
  const data = await request(`/api/announcements/${announcementId}/comments`, {
    method: "POST",
    body: JSON.stringify({ comment_text: commentText }),
  });
  return data.comments ?? [];
}
