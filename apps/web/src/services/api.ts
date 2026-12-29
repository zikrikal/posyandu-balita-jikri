export interface ApiEnvelope<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, unknown>;
}

export interface HealthData {
  service: string;
  version: string;
  status: string;
  database: string;
}

export interface LoginPlaceholderData {
  status: string;
  identifier: string;
  note: string;
}

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;
  errors?: Record<string, unknown>;

  constructor(message: string, status: number, errors?: Record<string, unknown>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiEnvelope<T>> {
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    cache: "no-store",
  });

  const body = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok || !body?.success) {
    throw new ApiError(
      body?.message || `Permintaan API gagal (HTTP ${response.status})`,
      response.status,
      body?.errors
    );
  }

  return body;
}

export function getApiBaseUrl(): string {
  return API_BASE_URL;
}

export function checkHealth(): Promise<ApiEnvelope<HealthData>> {
  return apiRequest<HealthData>("/health");
}

export function loginPlaceholder(payload: {
  identifier: string;
  password: string;
}): Promise<ApiEnvelope<LoginPlaceholderData>> {
  return apiRequest<LoginPlaceholderData>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
