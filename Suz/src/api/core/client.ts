import { Platform } from "react-native";

const base =
  (
    process.env.EXPO_PUBLIC_API_URL ||
    (Platform.OS === "android"
      ? "http://10.0.2.2:5001"
      : "http://localhost:5001")
  ).replace(/\/$/, "") + "/api/v1";
export class RequestError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
  ) {
    super(message);
  }
}
export async function request<T>(
  path: string,
  body?: object,
  token?: string,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(base + path, {
      method: body ? "POST" : "GET",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) {
      const code =
        response.status === 409
          ? (await response.json().catch(() => null))?.code
          : undefined;
      throw new RequestError(
        response.status,
        response.status === 401
          ? "E-poçt və ya şifrə yanlışdır."
          : response.status === 409 && path === "/mobile/auth/register"
            ? "Bu ünvan artıq qeydiyyatdan keçib. Daxil ol."
            : response.status === 429
              ? "Bir dəqiqə sonra yenidən cəhd et."
              : response.status === 400
                ? "Ad, e-poçt və şifrəni yoxla."
                : "Xidmət hazırda əlçatan deyil.",
        code,
      );
    }
    return response.status === 204 ? (undefined as T) : await response.json();
  } finally {
    clearTimeout(timer);
  }
}
