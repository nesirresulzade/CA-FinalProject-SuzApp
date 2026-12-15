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
    airline: "AJet",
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
  dob: "1998-06-14",
  gender: "Qadın",
  doc: "AA0000000",
  email: "aylin@example.az",
  phone: "+994500000000",
};
export type Person = typeof demoPerson;
export const seed: Ticket = {
  ref: "SUZ-DEMO",
  name: "Aylin Əliyeva",
  from: "GYD",
  to: "IST",
  date: dateISO(19),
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
  from: "IST",
  to: "GYD",
  date: dateISO(-18),
  seat: "11A",
  flight: "J2 076",
  time: "15:30",
};
