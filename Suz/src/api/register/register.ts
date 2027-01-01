import { request } from "../core/client";
import type { Credentials } from "../login/login";
export type Registration = Credentials & { displayName: string };
export function register(input: Registration) {
  return request<{ id: string; displayName: string; email: string }>(
    "/mobile/auth/register",
    input,
  );
}
