import { useEffect, useState } from "react";

import Storage from "@react-native-async-storage/async-storage";
import { cities, dateISO, Ticket } from "../../shared/model";
import { seed } from "../flights/mockFlights";
export function useTrips(userId: string) {
  const [tickets, setTickets] = useState<Ticket[]>([]),
    [current, setCurrent] = useState<Ticket>(seed),
    [tripTab, setTripTab] = useState("Aktiv uçuşlar");
  const key = "suz.trips.v2." + userId;
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const raw = await Storage.getItem(key);
        const saved = raw ? JSON.parse(raw) : [];
        if (mounted)
          setTickets(
            Array.isArray(saved)
              ? saved.filter(
                  (t) =>
                    t &&
                    t.from in cities &&
                    t.to in cities &&
                    typeof t.date === "string" &&
                    typeof t.name === "string",
                )
              : [],
          );
      } catch {
        if (mounted) setTickets([]);
      } finally {
        if (mounted) setReady(true);
      }
    }
    void load();
    return () => {
      mounted = false;
    };
  }, [key]);
  const upcoming = tickets
    .filter((t) => t.date >= dateISO(0))
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  async function save(created: Ticket[]) {
    if (!ready || !created.length) throw Error("Bilet siyahısı hazır deyil");
    const next = [...created, ...tickets];
    await Storage.setItem(key, JSON.stringify(next));
    setTickets(next);
    setCurrent(created[0]);
    setTripTab("Aktiv uçuşlar");
  }
  return {
    tickets,
    current,
    setCurrent,
    tripTab,
    setTripTab,
    upcoming,
    save,
    ready,
  };
}
