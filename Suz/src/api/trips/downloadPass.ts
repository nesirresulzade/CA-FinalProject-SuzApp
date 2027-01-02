import { base } from "../core/baseUrl";
import { RequestError } from "../core/client";

export async function downloadPass(token: string, id: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(
      base + "/mobile/tickets/" + encodeURIComponent(id) + "/pass",
      {
        headers: {
          Authorization: "Bearer " + token,
          Accept: "application/pdf",
        },
        signal: controller.signal,
      },
    );
    if (!response.ok) {
      throw new RequestError(
        response.status,
        response.status === 401
          ? "Sessiya bitib. Yenidən daxil ol."
          : response.status === 409
            ? "Bu bilet artıq aktiv deyil."
            : response.status === 404
              ? "Minik talonu tapılmadı."
              : "PDF yüklənmədi. Yenidən cəhd et.",
      );
    }
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (
      response.headers.get("content-type")?.split(";")[0] !==
        "application/pdf" ||
      String.fromCharCode(...bytes.subarray(0, 5)) !== "%PDF-"
    ) {
      throw new RequestError(0, "Serverdən düzgün PDF alınmadı.");
    }
    return bytes;
  } catch (error) {
    if (error instanceof RequestError) throw error;
    throw new RequestError(0, "PDF yüklənmədi. Bağlantını yoxla.");
  } finally {
    clearTimeout(timeout);
  }
}
