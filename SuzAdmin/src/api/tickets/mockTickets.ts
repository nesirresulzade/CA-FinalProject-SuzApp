import { capacity, type Flight } from "../flights/mockFlights";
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
