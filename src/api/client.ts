import { LockParams, CrossingLog } from '../../shared/types.js';

const API_BASE = '/api';

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return response.json();
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
  message?: string;
}

export const lockParamsApi = {
  getAll: () => request<ApiResponse<LockParams[]>>('/lock-params'),
  getById: (id: number) => request<ApiResponse<LockParams>>(`/lock-params/${id}`),
  create: (params: Omit<LockParams, 'id' | 'createdAt' | 'updatedAt'>) => 
    request<ApiResponse<LockParams>>('/lock-params', {
      method: 'POST',
      body: JSON.stringify(params),
    }),
  update: (id: number, params: Partial<Omit<LockParams, 'id' | 'createdAt'>>) =>
    request<ApiResponse<LockParams>>(`/lock-params/${id}`, {
      method: 'PUT',
      body: JSON.stringify(params),
    }),
  delete: (id: number) =>
    request<ApiResponse<void>>(`/lock-params/${id}`, {
      method: 'DELETE',
    }),
};

export const crossingLogsApi = {
  getAll: (limit?: number) => 
    request<ApiResponse<CrossingLog[]>>(
      limit ? `/crossing-logs?limit=${limit}` : '/crossing-logs'
    ),
  getHighScore: () => request<ApiResponse<CrossingLog | null>>('/crossing-logs/high-score'),
  create: (log: Omit<CrossingLog, 'id' | 'createdAt'>) =>
    request<ApiResponse<CrossingLog>>('/crossing-logs', {
      method: 'POST',
      body: JSON.stringify(log),
    }),
  delete: (id: number) =>
    request<ApiResponse<void>>(`/crossing-logs/${id}`, {
      method: 'DELETE',
    }),
};

export default {
  lockParams: lockParamsApi,
  crossingLogs: crossingLogsApi,
};
