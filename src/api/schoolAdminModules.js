import { request } from "../auth/api";
import { fetchModulesRequest } from "./modules";

function mergePublishedModules(apiModules, localModules) {
  const byKey = new Map();

  for (const mod of apiModules) {
    if (mod.status === "Published") {
      byKey.set(`api-${mod.id}`, mod);
    }
  }

  for (const mod of localModules) {
    if (mod.status !== "Published") continue;
    const duplicate = Array.from(byKey.values()).some(
      (existing) =>
        existing.title === mod.title && existing.file_name === mod.file_name
    );
    if (!duplicate) {
      byKey.set(`local-${mod.id}`, mod);
    }
  }

  return Array.from(byKey.values());
}

export async function fetchSchoolAdminModulesRequest() {
  const [apiResult, localResult] = await Promise.allSettled([
    request("/api/school-admin/modules").then((data) => data.modules ?? []),
    fetchModulesRequest(),
  ]);

  const apiModules = apiResult.status === "fulfilled" ? apiResult.value : [];
  const localModules = localResult.status === "fulfilled" ? localResult.value : [];

  if (apiResult.status === "rejected" && localResult.status === "rejected") {
    throw apiResult.reason;
  }

  return mergePublishedModules(apiModules, localModules);
}

export async function fetchPublishedModulesForAllRequest() {
  const [apiResult, localResult] = await Promise.allSettled([
    request("/api/modules/published").then((data) => data.modules ?? []),
    fetchModulesRequest(),
  ]);

  const apiModules = apiResult.status === "fulfilled" ? apiResult.value : [];
  const localModules = localResult.status === "fulfilled" ? localResult.value : [];

  if (apiResult.status === "rejected" && localResult.status === "rejected") {
    throw apiResult.reason;
  }

  return mergePublishedModules(apiModules, localModules);
}
