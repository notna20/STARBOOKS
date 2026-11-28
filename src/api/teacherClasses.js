import { request } from "../auth/api";
import { getMockAssignments, saveMockAssignment } from "./assignmentMock";

const csrf = () => request("/sanctum/csrf-cookie");

export async function fetchTeacherClassesRequest() {
  const data = await request("/api/teacher/classes");
  return data.classes ?? [];
}
export async function fetchTeacherClassRequest(id) {
  const data = await request(`/api/teacher/classes/${id}`);
  return data;
}

export async function fetchTeacherClassGradesRequest(classId) {
  return request(`/api/teacher/classes/${classId}/grades`);
}

export async function createTeacherGradeAssignmentRequest(classId, assignment) {
  await csrf();
  return request(`/api/teacher/classes/${classId}/grades/assignments`, {
    method: "POST",
    body: JSON.stringify(assignment),
  });
}

export async function saveTeacherStudentGradesRequest(classId, studentId, grades) {
  await csrf();
  return request(`/api/teacher/classes/${classId}/grades/students/${studentId}`, {
    method: "PUT",
    body: JSON.stringify({ grades }),
  });
}

export async function fetchAvailableStudentsRequest() {
  const data = await request("/api/teacher/available-students");
  return data.students ?? [];
}

export async function createTeacherClassRequest(className, studentIds) {
  await csrf();
  const data = await request("/api/teacher/classes", {
    method: "POST",
    body: JSON.stringify({ class_name: className, student_ids: studentIds }),
  });
  return data.class;
}

export async function updateTeacherClassRequest(id, className) {
  await csrf();
  const data = await request(`/api/teacher/classes/${id}`, {
    method: "PUT",
    body: JSON.stringify({ class_name: className }),
  });
  return data.class;
}

export async function deleteTeacherClassRequest(id) {
  await csrf();
  return request(`/api/teacher/classes/${id}`, { method: "DELETE" });
}

export async function createTeacherAnnouncementRequest(id, bodyText) {
  await csrf();
  const data = await request(`/api/teacher/classes/${id}/announcements`, {
    method: "POST",
    body: JSON.stringify({ body_text: bodyText }),
  });
  return data.announcement;
}

export async function addTeacherCommentRequest(id, commentText) {
  await csrf();
  const data = await request(`/api/announcements/${id}/comments`, {
    method: "POST",
    body: JSON.stringify({ comment_text: commentText }),
  });
  return data.comments ?? [];
}

export async function assignTeacherModuleRequest(classId, moduleId) {
  await csrf();
  const data = await request(`/api/teacher/classes/${classId}/modules`, {
    method: "POST",
    body: JSON.stringify({ module_id: moduleId }),
  });
  return data;
}

export async function removeTeacherModuleRequest(classId, moduleId) {
  await csrf();
  return request(`/api/teacher/classes/${classId}/modules/${moduleId}`, {
    method: "DELETE",
  });
}

export async function addTeacherStudentsRequest(classId, studentIds) {
  await csrf();
  const data = await request(`/api/teacher/classes/${classId}/students`, {
    method: "POST",
    body: JSON.stringify({ student_ids: studentIds }),
  });
  return data.students ?? [];
}

export async function removeTeacherStudentRequest(classId, studentId) {
  await csrf();
  return request(`/api/teacher/classes/${classId}/students/${studentId}`, {
    method: "DELETE",
  });
}

export async function fetchTeacherModulesRequest() {
  try {
    const data = await request("/api/teacher/modules");
    return data.modules ?? data.data ?? [];
  } catch (teacherEndpointError) {
    try {
      const data = await request("/api/modules/published");
      return data.modules ?? data.data ?? [];
    } catch {
      throw teacherEndpointError;
    }
  }
}

export async function fetchTeacherAssignmentsRequest() {
  try {
    const data = await request("/api/teacher/assignments");
    return data.assignments ?? [];
  } catch (error) {
    if (error.status) throw error;
    return getMockAssignments();
  }
}

export async function fetchClassAssignmentsRequest(classId) {
  try {
    const data = await request(`/api/classes/${classId}/assignments`);
    return data.assignments ?? [];
  } catch (error) {
    if (error.status) throw error;
    return getMockAssignments()
      .filter((item) => String(item.class_id) === String(classId))
      .filter((item) => item.status === "published" || item.status === "draft")
      .map((item) => ({ ...item, questions: item.questions ?? [], submissions_count: item.submissions_count ?? 0, students_count: item.students_count ?? 0 }));
  }
}

export async function saveTeacherAssignmentRequest(assignmentId, payload) {
  const path = assignmentId ? `/api/teacher/assignments/${assignmentId}` : "/api/teacher/assignments";
  try {
    await csrf();
    const data = await request(path, {
      method: assignmentId ? "PUT" : "POST",
      body: JSON.stringify(payload),
    });
    return data.assignment;
  } catch (error) {
    if (error.status) throw error;
    return saveMockAssignment(assignmentId, payload);
  }
}
