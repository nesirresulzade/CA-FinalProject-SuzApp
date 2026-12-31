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
const prices: Record<string, number> = {
  GYD: 189,
  IST: 189,
  TBS: 125,
  ESB: 215,
};
export const destinationPrice = (city: string) => prices[city] ?? 189;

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
