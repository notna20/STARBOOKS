import { request } from "../auth/api";

export const SCHOOL_ADMIN_STATUSES = ["Active", "Inactive"];

export async function fetchSchoolAdminsRequest() {
  const data = await request("/api/school-admins");
  return data.school_admins;
}

export async function createSchoolAdminRequest(payload) {
  const body = {
    name: payload.name.trim(),
    first_name: payload.first_name.trim(),
    last_name: payload.last_name.trim(),
    school: payload.school.trim(),
    email: payload.email.trim().toLowerCase(),
    password: payload.password,
    password_confirmation: payload.password_confirmation,
    role: "school_admin",
  };

  await request("/sanctum/csrf-cookie");
  const data = await request("/api/school-admins", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return data.school_admin;
}

export async function updateSchoolAdminRequest(id, payload) {
  const body = {
    name: payload.name.trim(),
    school: payload.school.trim(),
    email: payload.email.trim().toLowerCase(),
    status: payload.status,
  };

  if (payload.password) {
    body.password = payload.password;
  }

  await request("/sanctum/csrf-cookie");
  const data = await request(`/api/school-admins/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  return data.school_admin;
}

export async function deleteSchoolAdminRequest(id) {
  await request("/sanctum/csrf-cookie");
  return request(`/api/school-admins/${id}`, { method: "DELETE" });
}
