import { request } from "../core/client";
import type { Ticket } from "../../shared/model";
export const getTickets = (token: string) =>
  request<Ticket[]>("/mobile/tickets", undefined, token);
export const refund = (token: string, id: string) =>
  request<void>("/mobile/tickets/" + id + "/cancellations", {}, token);
export const activeTrip = (t: Ticket) =>
  !t.cancelled && Date.parse(t.departure) > Date.now();
