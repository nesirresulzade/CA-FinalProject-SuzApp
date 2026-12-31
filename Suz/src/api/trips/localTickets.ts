import Storage from "@react-native-async-storage/async-storage";
import { cities, dateISO, type Ticket } from "../../shared/model";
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
const key = (userId: string) => "suz.trips.v2." + userId;
export async function getTickets(userId: string): Promise<Ticket[]> {
  const raw = await Storage.getItem(key(userId));
  const saved = raw ? JSON.parse(raw) : [];
  return Array.isArray(saved)
    ? saved.filter(
        (t) =>
          t &&
          Object.hasOwn(cities, t.from) &&
          Object.hasOwn(cities, t.to) &&
          typeof t.ref === "string" &&
          typeof t.date === "string" &&
          typeof t.name === "string",
      )
    : [];
}
export function saveTickets(userId: string, tickets: Ticket[]) {
  return Storage.setItem(key(userId), JSON.stringify(tickets));
}
