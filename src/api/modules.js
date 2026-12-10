import { request } from "../auth/api";
import {
  createDefaultSlides,
  createSamplePdfBlob,
  parsePptxFile,
} from "../utils/moduleViewerUtils";

// Defaults to Laravel /api/system-admin/modules; set VITE_USE_MODULES_API=false to use browser IndexedDB fallback.
export const USE_MODULES_BACKEND_API = import.meta.env.VITE_USE_MODULES_API !== "false";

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

export const MODULE_STATUSES = ["Pending Review", "Approved", "Rejected", "Archived", "Draft"];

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
    file_blob: createSamplePdfBlob("Grade 10 Science - Quarter 1: Earth and Space", "Science"),
    status: "Approved",
    source_label: "DOST-STII",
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
    status: "Approved",
    source_label: "DOST-STII",
    updated_at: "2026-11-22",
  },
];

const LOCAL_MODULES_DB = "starbooks-local-modules";
const LOCAL_MODULES_STORE = "modules";
let localModulesDbPromise;
const localModuleUrls = new Map();
let mockModulesStore = [...INITIAL_MODULES];

function openLocalModulesDb() {
  if (localModulesDbPromise) return localModulesDbPromise;
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("Local module storage is unavailable in this browser."));
  }

  localModulesDbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(LOCAL_MODULES_DB, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(LOCAL_MODULES_STORE, {
        keyPath: "id",
        autoIncrement: true,
      });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      localModulesDbPromise = null;
      reject(request.error || new Error("Could not open local module storage."));
    };
  });

  return localModulesDbPromise;
}

function waitForTransaction(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error || new Error("Local module storage failed."));
    transaction.onabort = () => reject(transaction.error || new Error("Local module storage was interrupted."));
  });
}

function toLocalModuleRecord(module) {
  const metadata = { ...module };
  delete metadata.file_url;
  delete metadata.raw_file;
  return {
    ...metadata,
    file_blob: module.file_blob || module.raw_file || null,
  };
}

function getLocalModuleUrl(id, fileBlob) {
  if (!fileBlob) return null;
  if (!localModuleUrls.has(id)) {
    localModuleUrls.set(id, URL.createObjectURL(fileBlob));
  }
  return localModuleUrls.get(id);
}

function replaceLocalModuleUrl(id, fileBlob) {
  const previousUrl = localModuleUrls.get(id);
  if (previousUrl) URL.revokeObjectURL(previousUrl);
  localModuleUrls.delete(id);
  return getLocalModuleUrl(id, fileBlob);
}

function releaseLocalModuleUrl(id) {
  const url = localModuleUrls.get(id);
  if (url) URL.revokeObjectURL(url);
  localModuleUrls.delete(id);
}

async function readLocalModules() {
  const db = await openLocalModulesDb();
  const transaction = db.transaction(LOCAL_MODULES_STORE, "readwrite");
  const store = transaction.objectStore(LOCAL_MODULES_STORE);
  const request = store.getAll();
  const transactionComplete = waitForTransaction(transaction);
  let records = [];

  request.onsuccess = () => {
    records = request.result;
    if (records.length === 0) {
      records = INITIAL_MODULES.map(toLocalModuleRecord);
      records.forEach((record) => store.add(record));
      } else {
        records = records.map((record) => {
          if (record.status !== "Published") return record;
          const normalized = { ...record, status: "Approved" };
          store.put(normalized);
          return normalized;
        });
    }
  };

  await transactionComplete;
  return records;
}

async function createLocalModule(module) {
  const db = await openLocalModulesDb();
  const record = toLocalModuleRecord(module);
  delete record.id;

  const transaction = db.transaction(LOCAL_MODULES_STORE, "readwrite");
  const request = transaction.objectStore(LOCAL_MODULES_STORE).add(record);
  const transactionComplete = waitForTransaction(transaction);
  const id = await new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not save the module locally."));
  });
  await transactionComplete;
  return { ...record, id };
}

async function updateLocalModule(module) {
  const db = await openLocalModulesDb();
  const transaction = db.transaction(LOCAL_MODULES_STORE, "readwrite");
  transaction.objectStore(LOCAL_MODULES_STORE).put(toLocalModuleRecord(module));
  await waitForTransaction(transaction);
}

async function deleteLocalModule(id) {
  const db = await openLocalModulesDb();
  const transaction = db.transaction(LOCAL_MODULES_STORE, "readwrite");
  transaction.objectStore(LOCAL_MODULES_STORE).delete(id);
  await waitForTransaction(transaction);
}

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
    const compactSlides = slidesToSend.map(({ slideNumber, type, title, subtitle, badge, points }) => ({
      slideNumber,
      type,
      title,
      subtitle,
      badge,
      points,
    }));
    formData.append("slides", JSON.stringify(compactSlides));
  }

  // Laravel parses multipart/form-data on POST with _method spoofing for updates.
  if (isUpdate) {
    formData.append("_method", "PUT");
  }

  return formData;
}

export async function fetchModulesRequest() {
  if (USE_MODULES_BACKEND_API) {
    const data = await request("/api/system-admin/modules");
    return data.modules ?? data.data ?? [];
  }

  const records = await readLocalModules();
  mockModulesStore = records.map((module) => ({
    ...module,
    file_url: getLocalModuleUrl(module.id, module.file_blob),
  }));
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

  if (USE_MODULES_BACKEND_API) {
    await request("/sanctum/csrf-cookie");
    const data = await request("/api/system-admin/modules", {
      method: "POST",
      body: buildModuleFormData(payload, { slides: parsedSlides }),
    });
    return data.module ?? data.data;
  }

  const created = {
    title: payload.title.trim(),
    description: payload.description.trim(),
    grade_level: payload.grade_level,
    subject: payload.subject.trim(),
    file_name: file ? file.name : "module-file.pdf",
    file_type: ext || "PDF",
    file_size: file ? formatFileSize(file.size) : "1.0 MB",
    file_blob: file || null,
    slides: parsedSlides,
    source_label: "DOST-STII",
    status: "Pending Review",
    updated_at: new Date().toISOString().slice(0, 10),
  };

  const saved = await createLocalModule(created);
  const moduleWithUrl = {
    ...saved,
    file_url: getLocalModuleUrl(saved.id, saved.file_blob),
  };
  mockModulesStore = [moduleWithUrl, ...mockModulesStore];
  return moduleWithUrl;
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

  if (USE_MODULES_BACKEND_API) {
    await request("/sanctum/csrf-cookie");
    const data = await request(`/api/system-admin/modules/${id}`, {
      method: "POST",
      body: buildModuleFormData(payload, { isUpdate: true, slides: parsedSlides }),
    });
    return data.module ?? data.data;
  }

  let updatedModule = null;
  const index = mockModulesStore.findIndex((mod) => mod.id === id);
  if (index === -1) {
    throw new Error("Module not found in local storage.");
  }

  const mod = mockModulesStore[index];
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
    file_blob: file || mod.file_blob,
    slides: parsedSlides,
    updated_at: new Date().toISOString().slice(0, 10),
  };

  await updateLocalModule(updatedModule);
  if (file) {
    updatedModule.file_url = replaceLocalModuleUrl(id, file);
  }
  mockModulesStore = mockModulesStore.map((item) => (item.id === id ? updatedModule : item));

  return updatedModule;
}

export async function deleteModuleRequest(id) {
  if (USE_MODULES_BACKEND_API) {
    await request("/sanctum/csrf-cookie");
    return request(`/api/system-admin/modules/${id}`, { method: "DELETE" });
  }

  await deleteLocalModule(id);
  releaseLocalModuleUrl(id);
  mockModulesStore = mockModulesStore.filter((mod) => mod.id !== id);
  return { deleted: true, id };
}

export async function updateModuleStatusRequest(id, status) {
  if (USE_MODULES_BACKEND_API) {
    await request("/sanctum/csrf-cookie");
    const data = await request(`/api/system-admin/modules/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    return data.module ?? data.data;
  }

  const records = await readLocalModules();
  const module = records.find((item) => String(item.id) === String(id));
  if (!module) throw new Error("Module not found in local storage.");

  const updated = { ...module, status, updated_at: new Date().toISOString().slice(0, 10) };
  await updateLocalModule(updated);
  const moduleWithUrl = {
    ...updated,
    file_url: getLocalModuleUrl(updated.id, updated.file_blob),
  };
  mockModulesStore = mockModulesStore.map((item) =>
    String(item.id) === String(id) ? moduleWithUrl : item,
  );
  return moduleWithUrl;
}
