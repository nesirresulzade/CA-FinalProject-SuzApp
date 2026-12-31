import { Platform } from "react-native";

const base =
  (
    process.env.EXPO_PUBLIC_API_URL ||
    (Platform.OS === "android"
      ? "http://10.0.2.2:5001"
      : "http://localhost:5001")
  ).replace(/\/$/, "") + "/api/v1";
export const passwordChecks = (v: string) =>
  [
    ["8–256 simvol", v.length >= 8 && v.length <= 256],
    ["Böyük və kiçik hərf (A–Z, a–z)", /[A-Z]/.test(v) && /[a-z]/.test(v)],
    ["Rəqəm (0–9)", /[0-9]/.test(v)],
    ["Xüsusi işarə, məsələn ! @ # $ %", /[^\p{L}\p{N}\s]/u.test(v)],
  ] as const;
type Profile = { id: string; displayName: string; email: string };
async function request<T>(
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
    if (!response.ok)
      throw new Error(
        response.status === 401
          ? "E-poçt və ya şifrə yanlışdır."
          : response.status === 409
            ? "Bu ünvan artıq qeydiyyatdan keçib. Daxil ol."
            : response.status === 429
              ? "Bir dəqiqə sonra yenidən cəhd et."
              : response.status === 400
                ? "Ad, e-poçt və şifrəni yoxla."
                : "Xidmət hazırda əlçatan deyil.",
      );
    return response.status === 204 ? (undefined as T) : await response.json();
  } finally {
    clearTimeout(timer);
  }
}
export async function authenticate(
  email: string,
  password: string,
  displayName?: string,
) {
  if (displayName)
    await request("/auth/register", { email, password, displayName });
  const { accessToken } = await request<{ accessToken: string }>(
    "/auth/login",
    { email, password },
  );
  const profile = await request<Profile>("/me", undefined, accessToken);
  return { profile, accessToken };
}
export const signOut = (token: string) => request("/auth/logout", {}, token);
