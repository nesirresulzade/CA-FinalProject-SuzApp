import { useEffect, useState } from "react";
import { getPassengers, type List } from "../../api/passengers/getPassengers";
import { ApiError } from "../../api/core/client";
export function usePassengers(token: string, expire: () => void) {
  const [q, search] = useState(""),
    [page, change] = useState(1),
    [revision, refresh] = useState(0);
  const [data, set] = useState<List | null>(null),
    [error, fail] = useState(false);
  useEffect(() => {
    const c = new AbortController();
    set(null);
    fail(false);
    const t = setTimeout(async () => {
      try {
        const list = await getPassengers(token, page, q, c.signal);
        if (!c.signal.aborted) set(list);
      } catch (e) {
        if (
          !c.signal.aborted &&
          e instanceof ApiError &&
          [401, 403].includes(e.status)
        ) {
          expire();
          return;
        }
        if (!c.signal.aborted) fail(true);
      }
    }, 250);
    return () => {
      clearTimeout(t);
      c.abort();
    };
  }, [q, page, revision, token, expire]);
  return { q, search, page, change, refresh, data, error };
}
