import { request } from "../core/client";
type LoginResponse = { accessToken: string; expiresIn: number };
export async function login(email: string, password: string) {
  const data = await request<LoginResponse>("/login", {
    body: { email, password },
  });
  if (!data.accessToken) throw Error("Token yoxdur");
  return data;
}
