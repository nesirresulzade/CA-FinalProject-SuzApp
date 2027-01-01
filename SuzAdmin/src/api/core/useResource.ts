import { useState, useEffect } from "react";
import { ApiError, request } from "./client";

export function useResource<T>(
  path: string,
  token: string,
  expire: () => void,
  version = 0,
  pollMs = 20000,
) {
  const [result, set] = useState<{
    path: string;
    token: string;
    value?: T;
    error?: string;
    loading?: boolean;
  }>();
  useEffect(() => {
    if (!token || !path) {
      set(undefined);
      return;
    }
    let controller: AbortController | undefined;
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      const current = new AbortController();
      controller = current;
      const timeout = setTimeout(() => current.abort(), 12000);
      try {
        const value = await request<T>(path, { token, signal: current.signal });
        if (!disposed) set({ path, token, value });
      } catch (e) {
        if (disposed) return;
        if (e instanceof ApiError && e.status === 401) {
          expire();
          return;
        }
        set({ path, token, error: "Məlumat alınmadı." });
      } finally {
        clearTimeout(timeout);
      }
      if (!disposed && pollMs > 0) timer = setTimeout(refresh, pollMs);
    }
    let disposed = false;
    set((prev) => ({
      path,
      token,
      loading: true,
      value:
        prev?.path === path && prev.token === token ? prev.value : undefined,
    }));
    // Skip a development StrictMode mount that is cleaned up immediately.
    timer = setTimeout(refresh, 0);
    return () => {
      disposed = true;
      clearTimeout(timer);
      controller?.abort();
    };
  }, [path, token, expire, version, pollMs]);
  return result?.path === path && result.token === token ? result : undefined;
}
