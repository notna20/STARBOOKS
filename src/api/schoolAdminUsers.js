import { request } from "../auth/api";

export const SCHOOL_USER_ROLES = ["Student", "Teacher"];

export async function fetchSchoolAdminUsersRequest() {
  const data = await request("/api/school-admin/users");
  return data.users;
}

export async function createSchoolAdminUserRequest(payload) {
  const body = {
    username: payload.email.trim().toLowerCase().split("@")[0],
    first_name: payload.first_name.trim(),
    last_name: payload.last_name.trim(),
    password: payload.password,
    password_confirmation: payload.password_confirmation,
    role: payload.role,
  };

  await request("/sanctum/csrf-cookie");
  const data = await request("/api/school-admin/users", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return data.user;
}

export async function updateSchoolAdminUserRequest(id, payload) {
  const body = {
    username: payload.email.trim().toLowerCase().split("@")[0],
    role: payload.role,
  };

  if (payload.password) {
    body.password = payload.password;
  }

  await request("/sanctum/csrf-cookie");
  const data = await request(`/api/school-admin/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  return data.user;
}

export async function deleteSchoolAdminUserRequest(id) {
  await request("/sanctum/csrf-cookie");
  return request(`/api/school-admin/users/${id}`, {
    method: "DELETE",
  });
}
