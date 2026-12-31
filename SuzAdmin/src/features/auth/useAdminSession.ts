import { useCallback, useEffect, useState } from "react";
import { logout } from "../../api/logout/logout";
export function useAdminSession() {
  const [session, set] = useState<{
    token: string;
    email: string;
    expiresIn: number;
  } | null>(null);
  const expire = useCallback(() => {
    set(null);
    location.hash = "login";
  }, []);
  useEffect(() => {
    if (!session) return;
    const timeout = setTimeout(expire, session.expiresIn * 1000);
    return () => clearTimeout(timeout);
  }, [session, expire]);
  function enter(token: string, email: string, expiresIn: number) {
    set({ token, email, expiresIn: expiresIn || 1800 });
    location.hash = "overview";
  }
  function leave() {
    if (session) void logout(session.token).catch(() => {});
    expire();
  }
  return {
    enter,
    leave,
    expire,
    logged: !!session,
    token: session?.token ?? "",
    email: session?.email ?? "",
  };
}
