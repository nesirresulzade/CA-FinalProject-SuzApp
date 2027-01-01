import { useState, useEffect } from "react";
import { seats, seatById, type Seat } from "../../shared/model";
import type { Flight } from "../../api/flights/flights";
import { getOccupied } from "../../api/cabin/seats";
export function useSeatSelection(
  klass: string,
  count: number,
  round: boolean,
  token: string,
  first: Flight | undefined,
  last: Flight | undefined,
  page: string,
) {
  const [hasSeat, setHasSeat] = useState(false),
    [choice, setSeat] = useState<Seat>(seatById["12A"]),
    [assigned, setAssigned] = useState<string[]>([]);
  const index = assigned.length >= count && round ? count : 0;
  const activeFlight = index ? last : first;
  const flightId = activeFlight?.id;
  const enabled = page === "map" || page === "cabin";
  const [state, set] = useState<{ id: number; occupied?: string[] }>();
  useEffect(() => {
    if (!enabled || !flightId) {
      set(undefined);
      return;
    }
    let live = true,
      timer: ReturnType<typeof setTimeout>;
    async function poll(id: number) {
      try {
        const occupied = await getOccupied(token, id);
        if (live) set({ id, occupied });
      } catch {
        if (live) set({ id });
      }
      if (live) timer = setTimeout(() => poll(id), 4000);
    }
    void poll(flightId);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [enabled, flightId, token]);
  const ready = state && state.id === flightId;
  const occupied = ready ? state.occupied : undefined;
  const reserved = [...(occupied ?? []), ...assigned.slice(index)];
  const seat = { ...choice, busy: reserved.includes(choice.id) };
  const blocked = !occupied || seat.busy || seat.cabin !== klass;
  const firstSeat = klass === "Biznes" ? "1A" : "12A";
  const available = seats.filter(
    (s) => s.cabin === klass && !reserved.includes(s.id),
  );
  function reserve() {
    if (blocked) return;
    const next = [...assigned, seat.id];
    setAssigned(next);
    if (next.length === count * (round ? 2 : 1)) return "passenger";
    const candidate =
      available.find((s) => s.id !== seat.id && s.row === seat.row) ??
      available.find((s) => s.id !== seat.id);
    setSeat(next.length % count && candidate ? candidate : seatById[firstSeat]);
    setHasSeat(false);
    return "map";
  }
  return {
    seat,
    setSeat,
    assigned,
    setAssigned,
    hasSeat,
    setHasSeat,
    blocked,
    firstSeat,
    reserve,
    reserved,
    activeFlight,
    seatStep: (assigned.length % count) + 1,
    suggestions: available.slice(0, 3),
    inventoryStatus: occupied
      ? ""
      : ready
        ? "Yerlər yenilənmədi. Yenidən yoxlanılır…"
        : "Yerlər yoxlanılır…",
  };
}
