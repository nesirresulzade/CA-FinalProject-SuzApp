import { useRef, useState } from "react";
import { validDate } from "../../shared/dates";
import { dateISO, seatById, seatFee, fareFee, rules } from "../../shared/model";
import {
  pay,
  release,
  getId,
  hold,
  type Hold,
  type Person,
} from "../../api/checkout/booking";
import { RequestError } from "../../api/core/client";
import { cabinCode } from "../../api/flights/flights";
import type { useFlightSearch } from "../flights/useFlightSearch";

export function useCheckout(
  {
    count,
    round,
    flight,
    outbound,
    fare,
    outFare,
    token,
    klass,
  }: ReturnType<typeof useFlightSearch>,
  assigned: string[],
  save: (id: string) => Promise<void>,
  onBooked: () => void,
  setMessage: (s: string) => void,
  reselect: (changed: boolean) => void,
) {
  const [people, setPeople] = useState<Person[]>([]),
    [personIdx, setPersonIdx] = useState(0),
    [busy, wait] = useState(false);
  const [order, setOrder] = useState<Hold>(),
    lock = useRef(false),
    pending = useRef<{ body: string; id: string } | null>(null);
  const legs = flight
    ? round && outbound
      ? [
          { flight: outbound, fare: outFare, seats: assigned.slice(0, count) },
          { flight, fare, seats: assigned.slice(count) },
        ]
      : [{ flight, fare, seats: assigned }]
    : [];
  const baseCost = legs.reduce(
    (sum, l) => sum + count * (l.flight.price + fareFee(l.fare)),
    0,
  );
  const tax = legs.reduce((sum, l) => sum + count * l.flight.tax, 0);
  const seatCost = legs.reduce(
    (sum, l) =>
      sum + l.seats.reduce((v, id) => v + seatFee(seatById[id], l.fare), 0),
    0,
  );
  const total = Number((baseCost + tax + seatCost).toFixed(2));
  async function run(action: () => Promise<void>) {
    if (lock.current) return false;
    lock.current = true;
    wait(true);
    setMessage("");
    try {
      await action();
      return true;
    } catch (e) {
      if (e instanceof RequestError && e.status === 409) {
        pending.current = null;
        setOrder(undefined);
        reselect(e.code === "OFFER_CHANGED");
      } else
        setMessage(
          e instanceof RequestError && e.status === 400
            ? "Sərnişin və uçuş məlumatlarını yoxlayın."
            : "Sorğu təsdiqlənmədi. Yenidən cəhd edin.",
        );
      return false;
    } finally {
      wait(false);
      lock.current = false;
    }
  }
  async function nextPassenger(onPayment: () => void) {
    const p = people[personIdx],
      birthday = p.dob.split(".").reverse().join("-");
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
    if (personIdx + 1 < count) {
      setPersonIdx(personIdx + 1);
      return;
    }
    await run(async () => {
      const payload = {
        people,
        cabin: cabinCode(klass),
        total,
        legs: legs.map((l) => ({
          flightId: l.flight.id,
          flightVersion: l.flight.version,
          fareVersion: rules[l.fare].version,
          fare: l.fare,
          seats: l.seats,
        })),
      };
      const body = JSON.stringify(payload);
      if (pending.current && pending.current.body !== body) {
        try {
          await release(token, pending.current.id);
        } catch (e) {
          if (!(e instanceof RequestError && e.status === 404)) throw e;
        }
        pending.current = null;
      }
      if (!pending.current)
        pending.current = { body, id: (await getId(token)).id };
      setOrder(await hold(token, { ...payload, id: pending.current.id }));
      onPayment();
    });
  }
  async function abandon() {
    if (!order) return true;
    let paid = false;
    const ok = await run(async () => {
      try {
        await release(token, order.id);
      } catch (e) {
        if (e instanceof RequestError && e.status === 409) {
          await save(order.id);
          setOrder(undefined);
          pending.current = null;
          onBooked();
          paid = true;
          return;
        }
        throw e;
      }
      setOrder(undefined);
      pending.current = null;
    });
    return ok && !paid;
  }
  async function book() {
    if (!order) return;
    await run(async () => {
      await pay(token, order.id);
      await save(order.id);
      pending.current = null;
      setOrder(undefined);
      onBooked();
    });
  }
  return {
    people,
    setPeople,
    personIdx,
    setPersonIdx,
    busy,
    baseCost,
    tax,
    seatCost,
    total: order?.total ?? total,
    book,
    nextPassenger,
    abandon,
    expires: order?.expires,
  };
}
