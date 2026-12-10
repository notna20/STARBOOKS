import { request } from "../auth/api";

export async function fetchSchoolsRequest() {
  const data = await request("/api/system-admin/schools");
  return data.schools ?? [];
}

export async function createSchoolRequest(payload) {
  await request("/sanctum/csrf-cookie");
  const data = await request("/api/system-admin/schools", { method: "POST", body: JSON.stringify(payload) });
  return data.school;
}

export async function updateSchoolRequest(id, payload) {
  await request("/sanctum/csrf-cookie");
  const data = await request(`/api/system-admin/schools/${id}`, { method: "PUT", body: JSON.stringify(payload) });
  return data.school;
}

export async function deleteSchoolRequest(id) {
  await request("/sanctum/csrf-cookie");
  return request(`/api/system-admin/schools/${id}`, { method: "DELETE" });
}

export async function fetchSchoolAdminsRequest(schoolId) {
  const data = await request(`/api/system-admin/schools/${schoolId}/admins`);
  return data.school_admins ?? [];
}

export async function createSchoolAdminRequest(schoolId, payload) {
  await request("/sanctum/csrf-cookie");
  const data = await request(`/api/system-admin/schools/${schoolId}/admins`, { method: "POST", body: JSON.stringify(payload) });
  return data.school_admin;
}

export async function updateSchoolAdminRequest(schoolId, id, payload) {
  await request("/sanctum/csrf-cookie");
  const data = await request(`/api/system-admin/schools/${schoolId}/admins/${id}`, { method: "PUT", body: JSON.stringify(payload) });
  return data.school_admin;
}

export async function deleteSchoolAdminRequest(schoolId, id) {
  await request("/sanctum/csrf-cookie");
  return request(`/api/system-admin/schools/${schoolId}/admins/${id}`, { method: "DELETE" });
}
