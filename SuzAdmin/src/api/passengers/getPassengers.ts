import { request } from "../core/client";
type Passenger = {
  id: string;
  displayName: string;
  email: string;
  lastLoginUtc: string | null;
  isActive: boolean;
};
export type List = { total: number; items: Passenger[] };

export function getPassengers(
  token: string,
  page: number,
  q: string,
  signal: AbortSignal,
) {
  const query = new URLSearchParams({ page: String(page), q: q.trim() });
  return request<List>("/passengers?" + query, { token, signal });
}
