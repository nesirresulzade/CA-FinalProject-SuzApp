import { request } from "../core/client";
import {
  cities,
  seatById,
  seats,
  rules,
  type FareRule,
} from "../../shared/model";
export const airports: Record<string, string> = {};
export async function loadCatalog(accept: () => boolean = () => true) {
  const [list, plan, pricing] = await Promise.all([
    request<{ city: string; code: string; name: string }[]>("/airports/active"),
    request<{
      seats: { code: string; extraLegroom: boolean; cabin: string }[];
    }>("/layouts/SUZ-144"),
    request<{ fares: FareRule[] }>("/fares"),
  ]);
  if (
    plan.seats.length !== seats.length ||
    plan.seats.some((s) => !seatById[s.code]) ||
    !list.length ||
    !pricing.fares.length
  )
    throw Error("Kataloq uyğun deyil");
  if (!accept()) return;
  for (const k of Object.keys(rules)) delete rules[k];
  for (const k of Object.keys(cities)) {
    delete cities[k];
    delete airports[k];
  }
  for (const a of list) {
    cities[a.code] = a.city;
    airports[a.code] = a.name;
  }
  for (const s of plan.seats) {
    const seat = seatById[s.code];
    seat.extra = s.extraLegroom;
    seat.cabin = s.cabin === "Business" ? "Biznes" : "Ekonom";
  }
  for (const rule of pricing.fares) rules[rule.code] = rule;
}
