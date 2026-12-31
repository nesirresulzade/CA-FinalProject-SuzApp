import { useState } from "react";

import { Seat, seats, seatById } from "../../shared/model";

export function useSeatSelection(klass: string, count: number, round: boolean) {
  const [hasSeat, setHasSeat] = useState(false);
  const [seat, setSeat] = useState<Seat>(seatById["12A"]),
    [assigned, setAssigned] = useState<string[]>([]);
  const minSeatIndex = Math.floor(assigned.length / count) * count;
  const blocked =
    seat.busy ||
    assigned.slice(minSeatIndex).includes(seat.id) ||
    seat.cabin !== klass;
  const firstSeat = klass === "Biznes" ? "1A" : "12A";
  const seatStep = (assigned.length % count) + 1;
  const reserve = () => {
    if (blocked) return;
    const a = [...assigned, seat.id];
    setAssigned(a);

    if (a.length === count * (round ? 2 : 1)) {
      return "passenger";
    } else {
      const used = a.slice(Math.floor(a.length / count) * count);
      const available = seats.filter(
        (s) => s.cabin === klass && !s.busy && !used.includes(s.id),
      );
      const nextSeat =
        available.find((s) => s.row === seat.row) ?? available[0];
      setSeat(used.length && nextSeat ? nextSeat : seatById[firstSeat]);
      return "map";
    }
  };
  return {
    seat,
    setSeat,
    assigned,
    setAssigned,
    hasSeat,
    setHasSeat,
    blocked,
    seatStep,
    firstSeat,
    reserve,
  };
}
