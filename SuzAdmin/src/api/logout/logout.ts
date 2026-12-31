import { request } from "../core/client";
export function logout(token: string) {
  return request<void>("/logout", { token, body: {} });
}
