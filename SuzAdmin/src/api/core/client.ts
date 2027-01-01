export const api =
  (import.meta.env.VITE_API_URL || "http://localhost:5001").replace(/\/$/, "") +
  "/api/v1/admin";
export class ApiError extends Error {
  constructor(public status: number) {
    super("HTTP " + status);
  }
}
export async function request<T>(
  path: string,
  {
    token,
    body,
    signal,
  }: { token?: string; body?: object; signal?: AbortSignal } = {},
): Promise<T> {
  const response = await fetch(
    (path.startsWith("/layouts/") ? api.slice(0, -6) : api) + path,
    {
      method: body ? "POST" : "GET",
      signal: signal ?? AbortSignal.timeout(12000),
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    },
  );
  if (!response.ok) throw new ApiError(response.status);
  return response.status === 204 ? (undefined as T) : response.json();
}
