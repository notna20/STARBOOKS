import { request } from "../auth/api";

// Flip VITE_USE_MODULES_API=true in .env once Laravel /api/modules endpoints are ready.
const USE_BACKEND_API = import.meta.env.VITE_USE_MODULES_API === "true";

export const ALLOWED_MODULE_EXTENSIONS = [".pdf", ".ppt", ".pptx"];

export const GRADE_LEVELS = [
  "Grade 1",
  "Grade 2",
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
  "Grade 11",
  "Grade 12",
];

export const MODULE_STATUSES = ["Published", "Pending Review", "Draft"];

export const SUBJECT_SUGGESTIONS = [
  "Mathematics",
  "Science",
  "English",
  "Filipino",
  "Araling Panlipunan",
  "TLE",
  "EPP",
  "MAPEH",
  "Edukasyon sa Pagpapakatao",
  "Physics",
  "Chemistry",
  "Biology",
  "Research",
  "Computer Programming",
];

const INITIAL_MODULES = [
  {
    id: 1,
    title: "Grade 10 Science - Quarter 1: Earth and Space",
    description: "Covers plate tectonics, volcanoes, earthquakes, and disaster risk reduction.",
    grade_level: "Grade 10",
    subject: "Science",
    file_name: "grade-10-science-q1.pdf",
    file_type: "PDF",
    file_size: "4.2 MB",
    status: "Published",
    updated_at: "2026-11-20",
  },
];

// Frontend in-memory fallback store used while backend endpoints are not wired yet.
let mockModulesStore = [...INITIAL_MODULES];
let nextMockId = INITIAL_MODULES.length + 1;

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getFileExtension(fileName = "") {
  const dotIndex = fileName.lastIndexOf(".");
  if (dotIndex === -1) return "";
  return fileName.slice(dotIndex).toLowerCase();
}

export function validateModuleFile(file) {
  if (!file) return null;
  const ext = getFileExtension(file.name);
  if (!ALLOWED_MODULE_EXTENSIONS.includes(ext)) {
    return "Invalid file type. Accepted file formats: .PDF, .PPT, .PPTX";
  }
  return null;
}

export function buildModuleFormData(payload, { isUpdate = false } = {}) {
  const formData = new FormData();
  formData.append("title", payload.title.trim());
  formData.append("description", payload.description.trim());
  formData.append("grade_level", payload.grade_level);
  formData.append("subject", payload.subject.trim());
  formData.append("status", payload.status);

  if (payload.file) {
    formData.append("file", payload.file);
  }

  // Laravel parses multipart/form-data on POST with _method spoofing for updates.
  if (isUpdate) {
    formData.append("_method", "PUT");
  }

  return formData;
}

export async function fetchModulesRequest() {
  if (USE_BACKEND_API) {
    const data = await request("/api/modules");
    return data.modules ?? data.data ?? [];
  }

  return [...mockModulesStore];
}

export async function createModuleRequest(payload) {
  if (USE_BACKEND_API) {
    await request("/sanctum/csrf-cookie");
    const data = await request("/api/modules", {
      method: "POST",
      body: buildModuleFormData(payload),
    });
    return data.module ?? data.data;
  }

  const file = payload.file;
  const ext = getFileExtension(file.name).replace(".", "").toUpperCase();
  const created = {
    id: nextMockId++,
    title: payload.title.trim(),
    description: payload.description.trim(),
    grade_level: payload.grade_level,
    subject: payload.subject.trim(),
    file_name: file.name,
    file_type: ext || "PDF",
    file_size: formatFileSize(file.size),
    status: payload.status,
    updated_at: new Date().toISOString().slice(0, 10),
  };

  mockModulesStore = [created, ...mockModulesStore];
  return created;
}

export async function updateModuleRequest(id, payload) {
  if (USE_BACKEND_API) {
    await request("/sanctum/csrf-cookie");
    const data = await request(`/api/modules/${id}`, {
      method: "POST",
      body: buildModuleFormData(payload, { isUpdate: true }),
    });
    return data.module ?? data.data;
  }

  let updatedModule = null;
  mockModulesStore = mockModulesStore.map((mod) => {
    if (mod.id !== id) return mod;

    const file = payload.file;
    const ext = file ? getFileExtension(file.name).replace(".", "").toUpperCase() : mod.file_type;

    updatedModule = {
      ...mod,
      title: payload.title.trim(),
      description: payload.description.trim(),
      grade_level: payload.grade_level,
      subject: payload.subject.trim(),
      status: payload.status,
      file_name: file ? file.name : mod.file_name,
      file_type: ext || mod.file_type,
      file_size: file ? formatFileSize(file.size) : mod.file_size,
      updated_at: new Date().toISOString().slice(0, 10),
    };
    return updatedModule;
  });

  return updatedModule;
}

export async function deleteModuleRequest(id) {
  if (USE_BACKEND_API) {
    await request("/sanctum/csrf-cookie");
    return request(`/api/modules/${id}`, { method: "DELETE" });
  }

  mockModulesStore = mockModulesStore.filter((mod) => mod.id !== id);
  return { deleted: true, id };
}
