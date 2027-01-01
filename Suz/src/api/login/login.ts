import { request } from "../core/client";
export type Credentials = { email: string; password: string };
export type LoginResponse = {
  accessToken: string;
  expiresIn: number;
  refreshToken: string;
  tokenType: string;
};
export function login(input: Credentials) {
  return request<LoginResponse>("/mobile/auth/login", input);
}
