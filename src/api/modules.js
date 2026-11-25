import { request } from "../auth/api";
import {
  createDefaultSlides,
  createSamplePdfBlobUrl,
  parsePptxFile,
} from "../utils/moduleViewerUtils";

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
    file_url: createSamplePdfBlobUrl("Grade 10 Science - Quarter 1: Earth and Space", "Science"),
    status: "Published",
    updated_at: "2026-11-20",
  },
  {
    id: 2,
    title: "Grade 10 Mathematics - Polynomial Functions & Sequences",
    description: "Interactive presentation on arithmetic and geometric sequences with visual graph slides.",
    grade_level: "Grade 10",
    subject: "Mathematics",
    file_name: "grade-10-math-sequences.pptx",
    file_type: "PPTX",
    file_size: "8.5 MB",
    file_url: null,
    slides: createDefaultSlides({
      title: "Grade 10 Mathematics - Polynomial Functions & Sequences",
      subject: "Mathematics",
      grade_level: "Grade 10",
      description: "Interactive presentation on arithmetic and geometric sequences with visual graph slides.",
    }),
    status: "Published",
    updated_at: "2026-11-22",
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

export function buildModuleFormData(payload, { isUpdate = false, slides = null } = {}) {
  const formData = new FormData();
  formData.append("title", payload.title.trim());
  formData.append("description", payload.description.trim());
  formData.append("grade_level", payload.grade_level);
  formData.append("subject", payload.subject.trim());
  formData.append("status", payload.status);

  if (payload.file) {
    formData.append("file", payload.file);
  }

  const slidesToSend = slides ?? payload.slides;
  if (Array.isArray(slidesToSend) && slidesToSend.length > 0) {
    formData.append("slides", JSON.stringify(slidesToSend));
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
  const file = payload.file;
  const ext = file ? getFileExtension(file.name).replace(".", "").toUpperCase() : "PDF";
  const isPpt = ext.startsWith("PPT");

  let parsedSlides = null;
  if (file && isPpt) {
    parsedSlides = await parsePptxFile(file, payload);
  } else if (isPpt) {
    parsedSlides = createDefaultSlides(payload);
  }

  if (USE_BACKEND_API) {
    await request("/sanctum/csrf-cookie");
    const data = await request("/api/modules", {
      method: "POST",
      body: buildModuleFormData(payload, { slides: parsedSlides }),
    });
    return data.module ?? data.data;
  }

  const fileUrl = file ? URL.createObjectURL(file) : null;

  const created = {
    id: nextMockId++,
    title: payload.title.trim(),
    description: payload.description.trim(),
    grade_level: payload.grade_level,
    subject: payload.subject.trim(),
    file_name: file ? file.name : "module-file.pdf",
    file_type: ext || "PDF",
    file_size: file ? formatFileSize(file.size) : "1.0 MB",
    file_url: fileUrl,
    raw_file: file,
    slides: parsedSlides,
    status: payload.status,
    updated_at: new Date().toISOString().slice(0, 10),
  };

  mockModulesStore = [created, ...mockModulesStore];
  return created;
}

export async function updateModuleRequest(id, payload) {
  const currentMod = mockModulesStore.find((m) => m.id === id);
  const file = payload.file;
  const ext = file
    ? getFileExtension(file.name).replace(".", "").toUpperCase()
    : currentMod
      ? currentMod.file_type
      : "PDF";
  const isPpt = (ext || "").startsWith("PPT");

  let parsedSlides = currentMod ? currentMod.slides : null;
  if (file && isPpt) {
    parsedSlides = await parsePptxFile(file, payload);
  } else if (file && !isPpt) {
    parsedSlides = null;
  } else if (isPpt && !parsedSlides) {
    parsedSlides = createDefaultSlides(payload);
  }

  if (USE_BACKEND_API) {
    await request("/sanctum/csrf-cookie");
    const data = await request(`/api/modules/${id}`, {
      method: "POST",
      body: buildModuleFormData(payload, { isUpdate: true, slides: parsedSlides }),
    });
    return data.module ?? data.data;
  }

  const fileUrl = file ? URL.createObjectURL(file) : currentMod ? currentMod.file_url : null;

  let updatedModule = null;
  mockModulesStore = mockModulesStore.map((mod) => {
    if (mod.id !== id) return mod;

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
      file_url: fileUrl,
      raw_file: file || mod.raw_file,
      slides: parsedSlides,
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