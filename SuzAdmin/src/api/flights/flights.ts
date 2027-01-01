export const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Baku" }).format(
    new Date(),
  );
export const day = new Intl.DateTimeFormat("az-AZ", {
  timeZone: "Asia/Baku",
  dateStyle: "long",
}).format(new Date());
export const states = ["Plan üzrə", "Minik gedir", "Gecikir", "Uçub"];
export type Flight = {
  id: string;
  code: string;
  version: string;
  arrival: string;
  airline: string;
  terminal: string;
  tax: number;
  economy: number;
  business: number;
  direct: boolean;
  time: string;
  gate: string;
  status: string;
  sold: number;
  from: string;
  to: string;
  origin: string;
  destination: string;
  aircraft: string;
  departure: string;
};
export const percent = (n: number) => n.toFixed(1).replace(".", ",") + "%";
export const money = (n: number) =>
  n.toLocaleString("az-AZ", { maximumFractionDigits: 2 }) + " ₼";
export const route = (f: Flight) => f.from + " → " + f.to;
export const trip = (f: Flight) => f.origin + " — " + f.destination;
export const flightsPath = (date: string) => "/flights?date=" + date;
