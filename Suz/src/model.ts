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
    busy: (row * 7 + i * 3) % 13 === 0,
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
export const cities: Record<string, string> = {
  GYD: "Bakı",
  IST: "İstanbul",
  TBS: "Tbilisi",
  ESB: "Ankara",
};
export const fares = ["Light", "Standard", "Flex"] as const;
export type Fare = (typeof fares)[number];
export const fareFee = (f: Fare) => ({ Light: 0, Standard: 36, Flex: 96 })[f];
export const seatFee = (s: Seat, f: Fare) =>
  f === "Flex"
    ? 0
    : s.cabin === "Biznes"
      ? 45
      : s.extra
        ? 24
        : f === "Standard"
          ? 0
          : 12;
export interface Ticket {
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
