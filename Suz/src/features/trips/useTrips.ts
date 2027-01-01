import { useState, useEffect } from "react";
import type { Ticket } from "../../shared/model";
import { getTickets, refund, activeTrip } from "../../api/trips/tickets";
export function useTrips(token: string, page: string) {
  const [tickets, setTickets] = useState<Ticket[]>([]),
    [current, setCurrent] = useState<Ticket>(),
    [tripTab, setTripTab] = useState("Aktiv uçuşlar");
  const [tripError, error] = useState(""),
    [ready, setReady] = useState(false);
  useEffect(() => {
    if (!["home", "trips", "profile", "notifications"].includes(page)) return;
    let live = true;
    getTickets(token)
      .then((rows) => {
        if (live) {
          setTickets(rows);
          error("");
        }
      })
      .catch(() => {
        if (live) error("Biletlər yüklənmədi.");
      })
      .finally(() => {
        if (live) setReady(true);
      });
    return () => {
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
    try {
      await refund(token, id);
      setTickets(await getTickets(token));
      error("");
    } catch {
      error("Ləğv təsdiqlənmədi. Bileti yenidən yoxlayın.");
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
    cancel,
    tripError,
  };
}
