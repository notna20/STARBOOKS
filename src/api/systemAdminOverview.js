import { request } from "../auth/api";
import { fetchModulesRequest, USE_MODULES_BACKEND_API } from "./modules";
import { getLocalSystemActivities } from "./systemAdminActivity";

export async function fetchSystemAdminOverviewRequest() {
  const data = await request("/api/system-admin/overview");

  if (USE_MODULES_BACKEND_API) return data;

  const modules = await fetchModulesRequest();
  const localActivities = getLocalSystemActivities();
  const countStatus = (status) => modules.filter((module) => module.status === status).length;

  return {
    ...data,
    stats: {
      ...data.stats,
      total_modules: modules.length,
      pending_modules: countStatus("Pending Review"),
      approved_modules: countStatus("Approved"),
      storage_bytes: modules.reduce((total, module) => {
        const bytes = Number(module.file_blob?.size);
        return total + (Number.isFinite(bytes) ? bytes : 0);
      }, 0),
    },
    activities: [...localActivities, ...(data.activities ?? [])]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 30),
  };
}
