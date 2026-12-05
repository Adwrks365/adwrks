/** DataForSEO uses 20000 for a successful task at both API and task level. */
export const DATAFORSEO_API_OK = 20000;

export type DataForSeoTaskMeta = {
  apiStatusCode: number | null;
  apiStatusMessage: string | null;
  taskId: string | null;
  taskStatusCode: number | null;
  taskStatusMessage: string | null;
};

type RawTaskJson = {
  status_code?: number;
  status_message?: string;
  id?: string;
  result?: unknown[];
};

export type RawDataForSeoJson = {
  status_code?: number;
  status_message?: string;
  tasks?: RawTaskJson[];
};

export function readDataForSeoTaskMeta(json: RawDataForSeoJson): DataForSeoTaskMeta {
  const task = json.tasks?.[0];
  return {
    apiStatusCode: typeof json.status_code === "number" ? json.status_code : null,
    apiStatusMessage: typeof json.status_message === "string" ? json.status_message : null,
    taskId: typeof task?.id === "string" ? task.id : null,
    taskStatusCode: typeof task?.status_code === "number" ? task.status_code : null,
    taskStatusMessage: typeof task?.status_message === "string" ? task.status_message : null,
  };
}

/** Task accepted and returned a first result object (items may still be empty). */
export function dataForSeoTaskHasResult(json: RawDataForSeoJson): boolean {
  const meta = readDataForSeoTaskMeta(json);
  if (meta.apiStatusCode != null && meta.apiStatusCode !== DATAFORSEO_API_OK) return false;
  if (meta.taskStatusCode != null && meta.taskStatusCode !== DATAFORSEO_API_OK) return false;
  return Boolean(json.tasks?.[0]?.result?.[0]);
}

export function dataForSeoTaskFailureReason(meta: DataForSeoTaskMeta): string {
  if (meta.apiStatusCode != null && meta.apiStatusCode !== DATAFORSEO_API_OK) {
    return `api_${meta.apiStatusCode}`;
  }
  if (meta.taskStatusCode != null && meta.taskStatusCode !== DATAFORSEO_API_OK) {
    return `task_${meta.taskStatusCode}`;
  }
  if (!meta.taskId && meta.apiStatusCode === DATAFORSEO_API_OK) return "missing_task";
  return "missing_result";
}