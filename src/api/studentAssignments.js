import { request } from "../auth/api";
import { getMockAssignments } from "./assignmentMock";

export async function fetchStudentAssignmentsRequest() {
  try {
    const data = await request("/api/student/assignments");
    return data.assignments ?? [];
  } catch (error) {
    if (error.status) throw error;
    return getMockAssignments().filter((assignment) => assignment.status === "published");
  }
}
