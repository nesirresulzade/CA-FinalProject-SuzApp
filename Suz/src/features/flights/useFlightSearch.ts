import { useState } from "react";

import { dateISO, Fare } from "../../shared/model";
import { type Flight, useSchedule, minPrice } from "../../api/flights/flights";
export type Picker =
  | "party"
  | ""
  | "date"
  | "return"
  | "class"
  | "count"
  | "origin"
  | "dest";
import { shift } from "../../shared/dates";
export function useFlightSearch(token: string) {
  const [origin, setOrigin] = useState("GYD"),
    [dest, setDest] = useState("IST"),
    [date, setDate] = useState(dateISO(7)),
    [returnDate, setReturnDate] = useState(dateISO(14)),
    [round, setRound] = useState(false),
    [count, setCount] = useState(1),
    [klass, setKlass] = useState("Ekonom");
  const [picker, setPicker] = useState<Picker>(""),
    [dateDraft, setDateDraft] = useState(""),
    [directOnly, setDirectOnly] = useState(true),
    [sort, setSort] = useState("Ən ucuz"),
    [flight, setFlight] = useState<Flight>(),
    [outbound, setOutbound] = useState<Flight>(),
    [leg, setLeg] = useState(0),
    [fare, setFare] = useState<Fare>("Light");
  const [here, there] = leg === 0 ? [origin, dest] : [dest, origin],
    legDate = leg === 0 ? date : returnDate;
  const dates = Array.from({ length: 3 }, (_, i) => shift(legDate, i - 1));
  const [outFare, setOutFare] = useState<Fare>("Light");
  const forward = useSchedule(
    token,
    origin,
    shift(date, -1),
    klass,
    count,
    directOnly,
    3,
  );
  const reverse = useSchedule(
    token,
    dest,
    round ? shift(returnDate, -1) : "",
    klass,
    count,
    directOnly,
    3,
    origin,
  );
  const selected = leg ? reverse : forward;
  function routeFlights(from: string, to: string, day: string) {
    return ((from === origin ? forward : reverse)?.list ?? [])
      .filter(
        (f) =>
          f.from === from &&
          f.to === to &&
          f.date === day &&
          (!leg ||
            from === origin ||
            !outbound ||
            Date.parse(f.departure) > Date.parse(outbound.arrival)),
      )
      .sort((a, b) => a.price - b.price);
  }
  const routePrice = (from: string, to: string, d: string) =>
    minPrice(routeFlights(from, to, d));
  const destinationPrice = (code: string) => routePrice(origin, code, date);
  const choices = routeFlights(here, there, legDate).sort((a, b) =>
    sort === "Ən sürətli" ? a.duration - b.duration : a.price - b.price,
  );
  const searchStatus = selected?.failed
    ? "Uçuşlar yüklənmədi."
    : "Bu tarixdə uyğun uçuş yoxdur.";
  return {
    token,
    outFare,
    setOutFare,
    routeFlights,
    routePrice,
    destinationPrice,
    searchStatus,
    searching: !selected,
    destinationsPending: !forward,
    summaryPending: !forward || (round && !reverse),
    origin,
    setOrigin,
    dest,
    setDest,
    date,
    setDate,
    returnDate,
    setReturnDate,
    round,
    setRound,
    count,
    setCount,
    klass,
    setKlass,
    picker,
    setPicker,
    dateDraft,
    setDateDraft,
    directOnly,
    setDirectOnly,
    sort,
    setSort,
    flight: flight!,
    setFlight,
    outbound: outbound!,
    setOutbound,
    leg,
    setLeg,
    fare,
    setFare,
    here,
    there,
    legDate,
    dates,
    choices,
  };
}
