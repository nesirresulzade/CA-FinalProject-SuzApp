import { request } from "../core/client";
export const getOccupied = (token: string, id: number) =>
  request<string[]>("/mobile/flights/" + id + "/seats", undefined, token);
