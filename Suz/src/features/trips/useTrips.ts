import { useEffect, useState } from "react";

import { dateISO, Ticket } from "../../shared/model";
import { seed, getTickets, saveTickets } from "../../api/trips/localTickets";
export function useTrips(userId: string) {
  const [tickets, setTickets] = useState<Ticket[]>([]),
    [current, setCurrent] = useState<Ticket>(seed),
    [tripTab, setTripTab] = useState("Aktiv uçuşlar");

  const [ready, setReady] = useState(false);
  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const saved = await getTickets(userId);
        if (mounted) setTickets(saved);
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
  }, [userId]);
  const upcoming = tickets
    .filter((t) => t.date >= dateISO(0))
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  async function save(created: Ticket[]) {
    if (!ready || !created.length) throw Error("Bilet siyahısı hazır deyil");
    const next = [...created, ...tickets];
    await saveTickets(userId, next);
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
