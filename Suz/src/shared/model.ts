export const ROWS = Array.from({ length: 24 }, (_, i) => i + 1);
export const LETTERS = ["A", "B", "C", "D", "E", "F"] as const;
export type Letter = (typeof LETTERS)[number];
export interface Seat {
  id: string;
  row: number;
  letter: Letter;
  x: number;
  z: number;
  busy: boolean;
  extra: boolean;
  cabin: "Biznes" | "Ekonom";
}
export const rowZ = (r: number) =>
  (r - 1) * 0.81 + Math.min(r - 1, 2) * 0.19 + (r >= 10 ? 0.26 : 0);
const xs = [-1.39, -0.91, -0.43, 0.43, 0.91, 1.39];
export const seats: Seat[] = ROWS.flatMap((row) =>
  LETTERS.map((letter, i) => ({
    id: row + letter,
    row,
    letter,
    x: xs[i],
    z: rowZ(row),
    busy: false,
    extra: row === 10,
    cabin: row <= 2 ? "Biznes" : "Ekonom",
  })),
);
export const seatById = Object.fromEntries(
  seats.map((s) => [s.id, s]),
) as Record<string, Seat>;
export const positionName = (s: Seat) =>
  "AF".includes(s.letter)
    ? "Pəncərə kənarı"
    : "CD".includes(s.letter)
      ? "Koridor kənarı"
      : "Orta";
export const cities: Record<string, string> = {};
export type Fare = string;
export type FareRule = {
  version: number;
  description: string;
  refundable: boolean;
  code: Fare;
  addOn: number;
  normalFee: number;
  businessFee: number;
  extraFee: number;
};
export const rules = Object.create(null) as Record<Fare, FareRule>;
export const fareFee = (f: Fare) => rules[f].addOn;
export const seatFee = (s: Seat, f: Fare) =>
  s.cabin === "Biznes"
    ? rules[f].businessFee
    : s.extra
      ? rules[f].extraFee
      : rules[f].normalFee;
export interface Ticket {
  id: string;
  bookingId: string;
  fare: Fare;
  departure: string;
  boarding: string;
  delayed: boolean;
  cancelled: string | null;
  refundable: boolean;
  ref: string;
  name: string;
  from: string;
  to: string;
  date: string;
  seat: string;
  flight: string;
  time: string;
  total: number;
  returnDate?: string;
  gate?: string;
  direct?: boolean;
}
export function dateISO(offset: number) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export const months = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avqust",
  "sentyabr",
  "oktyabr",
  "noyabr",
  "dekabr",
] as const;
export function dateLabel(iso: string, short = false) {
  const [year, month, day] = iso.split("-").map(Number);
  const name = months[month - 1];
  return short ? day + " " + name.slice(0, 3) : day + " " + name + " " + year;
}
export function dayMonth(iso: string) {
  return dateLabel(iso).slice(0, -5);
}
export function boardingTime(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return new Date(Date.UTC(2000, 0, 1, hour, minute - 40))
    .toISOString()
    .slice(11, 16);
}
export const stopLabel = (direct = true) =>
  direct ? "Birbaşa" : "1 dayanacaq";
