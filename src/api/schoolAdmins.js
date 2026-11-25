import { request } from "../auth/api";

// Flip VITE_USE_SCHOOL_ADMINS_API=true in .env once Laravel /api/school-admins endpoints are ready.
const USE_BACKEND_API = import.meta.env.VITE_USE_SCHOOL_ADMINS_API === "true";

export const SCHOOL_ADMIN_STATUSES = ["Active", "Inactive"];

const INITIAL_SCHOOL_ADMINS = [
  {
    id: 1,
    name: "Maria Santos",
    school: "Bagong Silang Elementary School",
    email: "msantos@dost.edu.ph",
    status: "Active",
    updated_at: "2026-11-20",
  },
];

// Frontend in-memory fallback store used while backend endpoints are not wired yet.
let mockSchoolAdminsStore = [...INITIAL_SCHOOL_ADMINS];
let nextMockId = INITIAL_SCHOOL_ADMINS.length + 1;

export async function fetchSchoolAdminsRequest() {
  if (USE_BACKEND_API) {
    const data = await request("/api/school-admins");
    return data.school_admins ?? data.admins ?? data.data ?? [];
  }

  return [...mockSchoolAdminsStore];
}

export async function createSchoolAdminRequest(payload) {
  const body = {
    name: payload.name.trim(),
    school: payload.school.trim(),
    email: payload.email.trim().toLowerCase(),
    status: payload.status,
    password: payload.password,
    role: "school_admin",
  };

  if (USE_BACKEND_API) {
    await request("/sanctum/csrf-cookie");
    const data = await request("/api/school-admins", {
      method: "POST",
      body: JSON.stringify(body),
    });
    return data.school_admin ?? data.admin ?? data.data;
  }

  const created = {
    id: nextMockId++,
    name: body.name,
    school: body.school,
    email: body.email,
    status: body.status,
    updated_at: new Date().toISOString().slice(0, 10),
  };

  mockSchoolAdminsStore = [created, ...mockSchoolAdminsStore];
  return created;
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

  if (USE_BACKEND_API) {
    await request("/sanctum/csrf-cookie");
    const data = await request(`/api/school-admins/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
    return data.school_admin ?? data.admin ?? data.data;
  }

  let updatedAdmin = null;
  mockSchoolAdminsStore = mockSchoolAdminsStore.map((admin) => {
    if (admin.id !== id) return admin;

    updatedAdmin = {
      ...admin,
      name: body.name,
      school: body.school,
      email: body.email,
      status: body.status,
      updated_at: new Date().toISOString().slice(0, 10),
    };
    return updatedAdmin;
  });

  return updatedAdmin;
}

export async function deleteSchoolAdminRequest(id) {
  if (USE_BACKEND_API) {
    await request("/sanctum/csrf-cookie");
    return request(`/api/school-admins/${id}`, { method: "DELETE" });
  }

  mockSchoolAdminsStore = mockSchoolAdminsStore.filter((admin) => admin.id !== id);
  return { deleted: true, id };
}
