import { request } from "../core/client";
export const signOut = (token: string) =>
  request<void>("/auth/logout", {}, token);
