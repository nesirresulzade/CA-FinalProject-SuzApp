import { request } from "../core/client";
export type Profile = { id: string; displayName: string; email: string };
export function getProfile(token: string) {
  return request<Profile>("/me", undefined, token);
}
