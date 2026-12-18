export const day = "05 dekabr 2026";
export const cities = {
  GYD: "Bakı",
  IST: "İstanbul",
  ESB: "Ankara",
  TBS: "Tbilisi",
};
export const capacity = 144;
export type Airport = keyof typeof cities;
export const states = ["Plan üzrə", "Minik gedir", "Gecikir"] as const;
export type Flight = {
  id: string;
  code: string;
  from: Airport;
  to: Airport;
  time: string;
  gate: string;
  status: (typeof states)[number];
  sold: number;
  seat: string;
  ticket: number;
  name: string;
  fare: "Light" | "Standard" | "Flex";
  price: number;
};
export const flights: Flight[] = [
  {
    id: "j2075",
    code: "J2 075",
    from: "GYD",
    to: "IST",
    time: "09:20",
    gate: "B12",
    status: "Minik gedir",
    sold: 118,
    seat: "12A",
    ticket: 8306,
    name: "Aylin Əliyeva",
    fare: "Standard",
    price: 189,
  },
  {
    id: "tk333",
    code: "TK 333",
    from: "GYD",
    to: "IST",
    time: "13:10",
    gate: "A06",
    status: "Plan üzrə",
    sold: 103,
    seat: "11A",
    ticket: 8305,
    name: "Kamran Rzayev",
    fare: "Flex",
    price: 245,
  },
  {
    id: "j2923",
    code: "J2 923",
    from: "GYD",
    to: "TBS",
    time: "14:35",
    gate: "B04",
    status: "Plan üzrə",
    sold: 91,
    seat: "14C",
    ticket: 8304,
    name: "Nigar Hüseynova",
    fare: "Light",
    price: 125,
  },
  {
    id: "vf182",
    code: "VF 182",
    from: "GYD",
    to: "ESB",
    time: "16:20",
    gate: "A14",
    status: "Gecikir",
    sold: 126,
    seat: "12B",
    ticket: 8303,
    name: "Murad İsmayılov",
    fare: "Standard",
    price: 215,
  },
  {
    id: "j2076",
    code: "J2 076",
    from: "IST",
    to: "GYD",
    time: "18:40",
    gate: "D08",
    status: "Plan üzrə",
    sold: 110,
    seat: "9F",
    ticket: 8302,
    name: "Lalə Quliyeva",
    fare: "Flex",
    price: 189,
  },
];
export const sold = flights.reduce((s, f) => s + f.sold, 0);
export const percent = (value: number) =>
  value.toFixed(1).replace(".", ",") + "%";
export const money = (value: number) =>
  String(value).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₼";
export const route = (f: Flight) => f.from + " → " + f.to;
export const trip = (f: Flight) => cities[f.from] + " — " + cities[f.to];
export const sales = [48, 62, 55, 76, 68, 89, 82];
export const days = [
  "29 noy",
  "30 noy",
  "01 dek",
  "02 dek",
  "03 dek",
  "04 dek",
  "05 dek",
];
export const seats = Array.from(
  { length: capacity },
  (_, i) => Math.floor(i / 6) + 1 + "ABCDEF"[i % 6],
);
// Stable demo inventory. Keep the featured reservation and the same totals across views.
export function reservations(f: Flight) {
  const result = new Map([[f.seat, { ...f, ref: "SZ-" + f.ticket }]]);
  const names = [
    "Günay İbrahimova",
    "Elvin Quliyev",
    "Tural Abbasov",
    "Arzu Vəliyeva",
    "Samir Əliyev",
    "Zəhra Məmmədli",
    "Orxan Rzayev",
    "Səbinə Əliyeva",
  ];
  for (let i = 0; result.size < f.sold && i < capacity; i++) {
    const seat = seats[(i * 53 + f.ticket) % capacity];
    if (seat === f.seat) continue;
    result.set(seat, {
      ...f,
      seat,
      ref: "SZ-" + (10000 + (f.ticket - 8302) * capacity + i),
      name: names[i % names.length],
      fare: i % 3 === 0 ? "Light" : i % 3 === 1 ? "Standard" : "Flex",
    });
  }
  return result;
}
export type Booking =
  ReturnType<typeof reservations> extends Map<string, infer T> ? T : never;
