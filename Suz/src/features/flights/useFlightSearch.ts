import { useState } from "react";

import { dateISO, Fare } from "../../shared/model";
import {
  flights,
  type Flight,
  routeFlights,
} from "../../api/flights/mockFlights";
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
export function useFlightSearch() {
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
    [flight, setFlight] = useState(flights[0]),
    [outbound, setOutbound] = useState<Flight>(flights[0]),
    [leg, setLeg] = useState(0),
    [fare, setFare] = useState<Fare>("Light");
  const [here, there] = leg === 0 ? [origin, dest] : [dest, origin],
    legDate = leg === 0 ? date : returnDate;
  const dates = Array.from({ length: 3 }, (_, i) => shift(legDate, i - 1));
  const choices = routeFlights(here, there, legDate)
    .filter((f) => !directOnly || f.direct)
    .sort((a, b) =>
      sort === "Ən sürətli" ? a.duration - b.duration : a.price - b.price,
    );
  return {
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
    flight,
    setFlight,
    outbound,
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
