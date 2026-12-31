import { Platform } from "react-native";

const base =
  (
    process.env.EXPO_PUBLIC_API_URL ||
    (Platform.OS === "android"
      ? "http://10.0.2.2:5001"
      : "http://localhost:5001")
  ).replace(/\/$/, "") + "/api/v1";
export type Profile = { id: string; displayName: string; email: string };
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
  try {
    const { accessToken } = await request<{ accessToken: string }>(
      "/auth/login",
      { email, password },
    );
    if (!accessToken) throw new Error("Giriş cavabında token yoxdur.");
    const profile = await request<Profile>("/me", undefined, accessToken);
    if (!profile?.id || !profile.displayName || !profile.email)
      throw new Error("Hesab məlumatı oxunmadı.");
    return { profile, accessToken };
  } catch (error) {
    if (displayName)
      throw new Error(
        "Hesab yaradıldı. Giriş alınmadı, e-poçt və şifrə ilə daxil ol.",
      );
    throw error;
  }
}
export const signOut = (token: string) => request("/auth/logout", {}, token);

export type Session = Awaited<ReturnType<typeof authenticate>>;
