export const api =
  (import.meta.env.VITE_API_URL || "http://localhost:5001").replace(/\/$/, "") +
  "/api/v1/admin";
export class ApiError extends Error {
  constructor(
    public status: number,
    message?: string,
  ) {
    super(
      message ||
        (status === 409
          ? "Məlumat dəyişib və ya təkrarlanır. Yenidən yoxlayın."
          : status === 403
            ? "Bu əməliyyata icazəniz yoxdur."
            : "Məlumatları yoxlayıb yenidən cəhd edin."),
    );
  }
}
export async function request<T>(
  path: string,
  {
    token,
    body,
    method,
    signal,
  }: {
    token?: string;
    body?: object;
    method?: "PUT" | "DELETE";
    signal?: AbortSignal;
  } = {},
): Promise<T> {
  const response = await fetch(
    (path.startsWith("/layouts/") || (path === "/fares" && !body)
      ? api.slice(0, -6)
      : api) + path,
    {
      method: method ?? (body ? "POST" : "GET"),
      signal: signal ?? AbortSignal.timeout(12000),
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    },
  );
  if (!response.ok) {
    const detail = response.headers
      .get("content-type")
      ?.startsWith("text/plain")
      ? await response.text()
      : "";
    throw new ApiError(
      response.status,
      response.status < 500 ? detail : undefined,
    );
  }
  return response.status === 204 ? (undefined as T) : response.json();
}
