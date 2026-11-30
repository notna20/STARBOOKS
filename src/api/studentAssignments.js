import { request } from "../auth/api";

export async function fetchStudentAssignmentsRequest() {
  const data = await request("/api/student/assignments");
  return data.assignments ?? [];
}
