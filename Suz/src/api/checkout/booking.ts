import { request } from "../core/client";
export type Person = {
  name: string;
  surname: string;
  dob: string;
  gender: string;
  doc: string;
  email: string;
  phone: string;
};
export type Hold = { id: string; total: number; expires: string };
const base = "/mobile/bookings";
export const getId = (token: string) =>
  request<{ id: string }>(base + "/request-id", undefined, token);
export const hold = (token: string, body: object) =>
  request<Hold>(base, body, token);
export const pay = (token: string, id: string) =>
  request<void>(base + "/" + id + "/payments", {}, token);
export const release = (token: string, id: string) =>
  request<void>(base + "/" + id + "/release", {}, token);
