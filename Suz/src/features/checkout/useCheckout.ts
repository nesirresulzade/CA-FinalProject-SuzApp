import { validDate } from "../flights/mockFlights";
import { dateISO } from "../../shared/model";
import { useState } from "react";

import { fareFee, seatById, seatFee, Ticket } from "../../shared/model";
import { type Person } from "../flights/mockFlights";
import type { useFlightSearch } from "../flights/useFlightSearch";
export function useCheckout(
  {
    count,
    round,
    flight,
    outbound,
    fare,
    origin,
    dest,
    date,
    returnDate,
  }: ReturnType<typeof useFlightSearch>,
  assigned: string[],
  save: (created: Ticket[]) => Promise<void>,
  onBooked: () => void,
  setMessage: (v: string) => void,
) {
  const [people, setPeople] = useState<Person[]>([]),
    [personIdx, setPersonIdx] = useState(0);
  const [busy, setBusy] = useState(false);
  const [card, setCard] = useState("4242 4242 4242 4242"),
    [expiry, setExpiry] = useState("12/30"),
    [cvv, setCvv] = useState("123");
  function nextPassenger(onPayment: () => void) {
    const p = people[personIdx];
    const birthday = p.dob.split(".").reverse().join("-");
    if (
      Object.values(p).some((v) => !v.trim()) ||
      !validDate(birthday) ||
      birthday > dateISO(0) ||
      !/^.+@.+\..+$/.test(p.email) ||
      p.phone.replace(/\D/g, "").length < 7
    ) {
      setMessage("Sərnişin məlumatlarını yoxlayın.");
      return;
    }
    setMessage("");
    if (personIdx + 1 < count) setPersonIdx(personIdx + 1);
    else onPayment();
  }
  const baseCost =
    count *
    ((round ? outbound.price + flight.price : flight.price) +
      (round ? 2 : 1) * fareFee(fare));
  const seatCost = assigned.reduce(
      (v, id) => v + seatFee(seatById[id], fare),
      0,
    ),
    tax = count * (round ? 48 : 24),
    total = baseCost + seatCost + tax;
  const book = async () => {
    if (busy) return;
    if (
      card.replace(/\s/g, "") !== "4242424242424242" ||
      expiry !== "12/30" ||
      cvv !== "123"
    ) {
      setMessage("Demo kartı istifadə edin: 4242 4242 4242 4242, 12/30, 123.");
      return;
    }
    setBusy(true);
    try {
      const ref = Date.now().toString(36).toUpperCase();
      const created = assigned.map((id, i) => {
        const inbound = i >= count,
          p = people[i % count],
          f = round && !inbound ? outbound : flight;
        return {
          ref: "SUZ-" + ref + "-" + i,
          name: p.name + " " + p.surname,
          from: inbound ? dest : origin,
          to: inbound ? origin : dest,
          date: inbound ? returnDate : date,
          seat: id,
          flight: f.code,
          time: f.start,
          direct: f.direct,
          gate: "B12",
          total: f.price + fareFee(fare) + seatFee(seatById[id], fare) + 24,
        };
      });
      await save(created);
      setCard("4242 4242 4242 4242");
      setCvv("123");
      onBooked();
    } catch {
      setMessage("Bileti cihazda saxlamaq mümkün olmadı. Yenidən cəhd edin.");
    } finally {
      setBusy(false);
    }
  };
  return {
    people,
    nextPassenger,
    setPeople,
    personIdx,
    setPersonIdx,
    busy,
    card,
    setCard,
    expiry,
    setExpiry,
    cvv,
    setCvv,
    baseCost,
    seatCost,
    tax,
    total,
    book,
  };
}
