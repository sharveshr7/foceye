/** Shared HTTP client for the deployed FastAPI API. Configure VITE_API_URL per environment. */
const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "https://foceye-backend.onrender.com"
).replace(/\/$/, "");
const API_PREFIX = "/api/v1";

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

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = endpoint.startsWith("http") ? endpoint : `${API_BASE_URL}${API_PREFIX}${endpoint}`;
    const headers = this.getHeaders(options);

    let response: Response;
    try {
      response = await fetch(url, { ...options, headers });
    } catch (error) {
      console.error("Fetch error:", error);
      throw new ApiError(0, "Unable to reach the FOCEYE service. Check your network connection and API URL.");
    }

    if (response.status === 204) return undefined as T;

    const body: unknown = await response.json().catch(() => undefined);

    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem("foceye_token");
        window.dispatchEvent(new Event("foceye:unauthorized"));
      }

      const record = body && typeof body === "object" ? body as Record<string, unknown> : {};
      const detail = record.detail ?? record.message;
      const message = typeof detail === "string" ? detail : response.status === 422 ? "Please correct the highlighted form values." : `Request failed (${response.status}).`;

      throw new ApiError(response.status, message, body);
    }

    return body as T;
  }

  get<T>(endpoint: string) { return this.request<T>(endpoint); }
  post<T>(endpoint: string, data?: unknown) {
    return this.request<T>(endpoint, {
      method: "POST",
      body: data === undefined ? undefined : data instanceof FormData ? data : JSON.stringify(data)
    });
  }
  put<T>(endpoint: string, data: unknown) {
    return this.request<T>(endpoint, {
      method: "PUT",
      body: data instanceof FormData ? data : JSON.stringify(data)
    });
  }
  delete<T>(endpoint: string) { return this.request<T>(endpoint, { method: "DELETE" }); }

  getWsUrl(endpoint: string): string {
    const wsBase = (import.meta.env.VITE_WS_URL || "wss://foceye-backend.onrender.com/ws").replace(/\/$/, "");
    const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    return `${wsBase}${normalizedEndpoint}`;
  }
}

export const apiClient = new ApiClient();
export const authService = {
  signup: (data: { email: string; password: string; full_name: string; hospital_name?: string; hospital_registration_number?: string; hospital_type?: string; mobile_number?: string; city?: string; state?: string }) => apiClient.post("/auth/signup", data),
  login: (data: { email: string; password: string }) => apiClient.post<{ access_token: string; token_type: string; expires_in: number }>("/auth/login", data),
  me: () => apiClient.get("/auth/me"),
  logout: () => apiClient.post("/auth/logout"),
};
