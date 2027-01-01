import { useState, useEffect } from "react";
import { ApiError, request } from "./client";
export function useResource<T>(
  path: string,
  token: string,
  expire: () => void,
  version = 0,
) {
  const [result, set] = useState<{
    path: string;
    token: string;
    value?: T;
    error?: string;
  }>();
  useEffect(() => {
    if (!token || !path) return;
    let live = true,
      timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        const value = await request<T>(path, { token });
        if (live) set({ path, token, value });
      } catch (e) {
        if (!live) return;
        if (e instanceof ApiError && e.status === 401) {
          expire();
          return;
        }
        set({ path, token, error: "Məlumat alınmadı. Yenidən yoxlanılır…" });
      }
      if (live)
        timer = setTimeout(refresh, path.endsWith("/seats") ? 4000 : 20000);
    }
    void refresh();
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [path, token, expire, version]);
  return result?.path === path && result.token === token ? result : undefined;
}
