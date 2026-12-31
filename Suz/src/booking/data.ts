import { dateISO, type Ticket } from "../model";
export const flights = [
  {
    code: "J2 075",
    airline: "Azerbaijan Airlines",
    start: "09:20",
    end: "11:25",
    duration: 185,
    price: 189,
    direct: true,
  },
  {
    code: "TK 333",
    airline: "Turkish Airlines",
    start: "13:10",
    end: "15:05",
    duration: 175,
    price: 245,
    direct: true,
  },
  {
    code: "VF 182",
    airline: "AnadoluJet",
    start: "16:20",
    end: "21:00",
    duration: 340,
    price: 215,
    direct: false,
  },
];
export type Flight = (typeof flights)[number];
export const demoPerson = {
  name: "Aylin",
  surname: "Əliyeva",
  dob: "14.06.1998",
  gender: "Qadın",
  doc: "AA0000000",
  email: "aylin@example.az",
  phone: "+994 50 000 00 00",
};
export type Person = typeof demoPerson;
export const seed: Ticket = {
  ref: "SUZ-DEMO",
  name: "Aylin Əliyeva",
  from: "GYD",
  to: "IST",
  date: dateISO(7),
  seat: "12A",
  flight: "J2 075",
  time: "09:20",
  total: 225,
};
export const validDate = (d: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(d) &&
  !isNaN(Date.parse(d)) &&
  new Date(d + "T12:00:00Z").toISOString().startsWith(d);
export function shift(d: string, days: number) {
  const date = new Date(d + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
const prices: Record<string, number> = {
  GYD: 189,
  IST: 189,
  TBS: 125,
  ESB: 215,
};
export const destinationPrice = (city: string) => prices[city] ?? 189;

export const previousTicket: Ticket = {
  ...seed,
  ref: "SUZ-PAST",
  from: "GYD",
  to: "TBS",
  date: dateISO(-37),
  seat: "14C",
  flight: "J2 923",
  time: "07:50",
  gate: "A4",
  total: 161,
};
export const airports: Record<string, string> = {
  GYD: "Heydər Əliyev",
  IST: "İstanbul Hava Limanı",
  TBS: "Tbilisi Hava Limanı",
  ESB: "Esenboğa Hava Limanı",
};

// Demo fares use daily and weekly supplements. Keep each date's quote stable as the date strip moves.
const supplements = [0, 8, 14, 6, 18, 12, 16];
export function routePrice(from: string, to: string, date: string) {
  const days = Math.floor(Date.parse(date) / 86400000);
  return (
    destinationPrice(to === "GYD" ? from : to) +
    supplements[((days % 7) + 7) % 7] +
    (Math.floor(days / 7) % 5) * 4
  );
}
const inbound = [
  { code: "J2 076", start: "13:00", end: "17:05" },
  { code: "TK 334", start: "15:10", end: "19:05" },
  { code: "VF 183", start: "16:20", end: "23:00" },
];
export function routeFlights(from: string, to: string, date: string): Flight[] {
  const price = routePrice(from, to, date);
  return flights.map((f, i) => ({
    ...f,
    ...(to === "GYD" ? inbound[i] : {}),
    price: price + f.price - flights[0].price,
  }));
}
