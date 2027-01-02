import { base } from "./baseUrl";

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
    if (__DEV__ && response.status === 502) {
      throw new RequestError(
        502,
        "Expo serverinə qoşulduq, amma API cavab vermir. Kompüterdə Suz.Api-ni yoxla.",
      );
    }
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
  } catch (error) {
    if (error instanceof RequestError) throw error;
    if (controller.signal.aborted) {
      throw new RequestError(
        0,
        path === "/mobile/auth/register"
          ? "Qeydiyyat cavabı gecikdi. Hesabın yaranıb-yaranmadığını giriş edərək yoxla."
          : "Server vaxtında cavab vermədi. Yenidən cəhd et.",
      );
    }
    throw new RequestError(
      0,
      __DEV__
        ? "Serverə qoşulmaq alınmadı. Wi-Fi, Expo və API bağlantısını yoxla."
        : "Serverə qoşulmaq alınmadı. İnternet bağlantını yoxla.",
    );
  } finally {
    clearTimeout(timer);
  }
}
