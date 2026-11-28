import { request } from "../auth/api";

export async function fetchStudentClassesRequest() {
  const data = await request("/api/student/classes");
  return data.classes ?? [];
}
