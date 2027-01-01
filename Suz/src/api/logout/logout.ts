import { request } from "../core/client";
export const signOut = (token: string) =>
  request<void>("/mobile/auth/logout", {}, token);
