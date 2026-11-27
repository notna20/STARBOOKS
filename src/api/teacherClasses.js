import { request } from "../auth/api";

const csrf = () => request("/sanctum/csrf-cookie");

export async function fetchTeacherClassesRequest() {
  const data = await request("/api/teacher/classes");
  return data.classes ?? [];
}

export async function fetchTeacherClassRequest(id) {
  const data = await request(`/api/teacher/classes/${id}`);
  return data;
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
