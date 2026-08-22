/**
 * Shared HTTP API Client configured for the FOCEYE Production Backend.
 * Base URL defaults to deployed Render backend: https://foceye-backend-uk5t.onrender.com/api/v1
 */
const RAW_API_URL = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "https://foceye-backend-uk5t.onrender.com/api/v1"
).replace(/\/$/, "");

// Ensure API_BASE_URL ends with /api/v1
export const API_BASE_URL = RAW_API_URL.endsWith("/api/v1")
  ? RAW_API_URL
  : `${RAW_API_URL}/api/v1`;

export class ApiError extends Error {
  constructor(public status: number, message: string, public details?: unknown) {
    super(message);
    this.name = "ApiError";
  }
}

class ApiClient {
  private getHeaders(options: RequestInit = {}): Headers {
    const token = localStorage.getItem("foceye_token");
    const headers = new Headers(options.headers);
    if (options.body && !headers.has("Content-Type") && !(options.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
    }
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  }

  public async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const url = endpoint.startsWith("http")
      ? endpoint
      : `${API_BASE_URL}${normalizedEndpoint}`;

    const headers = this.getHeaders(options);

    let response: Response;
    try {
      response = await fetch(url, { ...options, headers });
    } catch (error) {
      console.warn(`[ApiClient] Network connection failed for ${url}:`, error);
      throw new ApiError(0, "Unable to reach the FOCEYE service. Please check your network connection.");
    }

    if (response.status === 204) return undefined as T;

    const body: unknown = await response.json().catch(() => undefined);

    if (!response.ok) {
      if (response.status === 401) {
        // Optional session expiration handling
        window.dispatchEvent(new Event("foceye:unauthorized"));
      }

      const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
      const detail = record.detail ?? record.message ?? record.error;
      const message =
        typeof detail === "string"
          ? detail
          : response.status === 422
          ? "Please correct the highlighted form values."
          : `Request failed with status ${response.status}.`;

      throw new ApiError(response.status, message, body);
    }

    return body as T;
  }

  get<T>(endpoint: string) {
    return this.request<T>(endpoint);
  }

  post<T>(endpoint: string, data?: unknown) {
    return this.request<T>(endpoint, {
      method: "POST",
      body: data === undefined ? undefined : data instanceof FormData ? data : JSON.stringify(data),
    });
  }

  put<T>(endpoint: string, data: unknown) {
    return this.request<T>(endpoint, {
      method: "PUT",
      body: data instanceof FormData ? data : JSON.stringify(data),
    });
  }

  delete<T>(endpoint: string) {
    return this.request<T>(endpoint, { method: "DELETE" });
  }

  getWsUrl(endpoint = ""): string {
    const defaultWs = "wss://foceye-backend-uk5t.onrender.com/api/v1/ws/device";
    const wsBase = (import.meta.env.VITE_WS_URL || defaultWs).replace(/\/$/, "");
    if (!endpoint) return wsBase;
    const normalized = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    return `${wsBase}${normalized}`;
  }

  async checkHealth(): Promise<{ status: string; service?: string } | null> {
    try {
      const rootUrl = API_BASE_URL.replace(/\/api\/v1$/, "");
      const res = await fetch(`${rootUrl}/api/v1/health`);
      if (res.ok) return await res.json();
    } catch (err) {
      console.warn("[ApiClient] Health check probe failed:", err);
    }
    return null;
  }
}

export const apiClient = new ApiClient();
