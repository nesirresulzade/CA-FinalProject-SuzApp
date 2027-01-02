import { useState, useEffect } from "react";
import type { Ticket } from "../../shared/model";
import { getTickets, refund, activeTrip } from "../../api/trips/tickets";
export function useTrips(token: string, page: string) {
  const [tickets, setTickets] = useState<Ticket[]>([]),
    [current, setCurrent] = useState<Ticket>(),
    [tripTab, setTripTab] = useState("Aktiv uçuşlar");
  const [cancelling, setCancelling] = useState("");
  const [tripError, error] = useState(""),
    [ready, setReady] = useState(false);
  useEffect(() => {
    if (!["home", "trips", "profile", "notifications", "pass"].includes(page))
      return;
    let live = true;
    const load = () =>
      getTickets(token)
        .then((rows) => {
          if (live) {
            setTickets(rows);
            setCurrent((old) =>
              old ? (rows.find((r) => r.id === old.id) ?? old) : old,
            );
            error("");
          }
        })
        .catch(() => {
          if (live) error("Biletlər yüklənmədi.");
        })
        .finally(() => {
          if (live) setReady(true);
        });
    void load();
    const interval = setInterval(load, 20000);
    return () => {
      clearInterval(interval);
      live = false;
    };
  }, [token, page]);
  async function save(id: string) {
    const rows = await getTickets(token),
      ticket = rows.find((t) => t.bookingId === id);
    if (!ticket) throw Error("Bilet tapılmadı");
    setTickets(rows);
    setCurrent(ticket);
    setTripTab("Aktiv uçuşlar");
  }
  async function cancel(id: string) {
    if (cancelling) return;
    setCancelling(id);
    try {
      await refund(token, id);
      setTickets(await getTickets(token));
      error("");
    } catch {
      error("Ləğv təsdiqlənmədi. Bileti yenidən yoxlayın.");
    } finally {
      setCancelling("");
    }
  }
  const upcoming = tickets
    .filter(activeTrip)
    .sort((a, b) => Date.parse(a.departure) - Date.parse(b.departure))[0];
  return {
    tickets,
    current: current!,
    setCurrent,
    tripTab,
    setTripTab,
    upcoming,
    save,
    ready,
    cancelling,
    cancel,
    tripError,
  };
}
