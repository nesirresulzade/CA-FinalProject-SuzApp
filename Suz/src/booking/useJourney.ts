import { authenticate, passwordChecks, signOut } from "./session";
import { useEffect, useState } from "react";
import { BackHandler } from "react-native";
import Storage from "@react-native-async-storage/async-storage";
import {
  cities,
  dateISO,
  Fare,
  fareFee,
  Seat,
  seats,
  seatById,
  seatFee,
  Ticket,
} from "../model";
import {
  flights,
  seed,
  type Person,
  type Flight,
  shift,
  validDate,
  routeFlights,
} from "./data";
type Picker =
  | "party"
  | ""
  | "date"
  | "return"
  | "class"
  | "count"
  | "origin"
  | "dest";
export type Page =
  | "splash"
  | "intro"
  | "auth"
  | "home"
  | "route"
  | "routeSummary"
  | "pastPass"
  | "results"
  | "details"
  | "map"
  | "cabin"
  | "passenger"
  | "pay"
  | "pass"
  | "trips"
  | "profile"
  | "notifications";
export function useJourney() {
  const [page, setPage] = useState<Page>("splash"),
    [history, setHistory] = useState<Page[]>([]),
    [slide, setSlide] = useState(0),
    [register, setRegister] = useState(false);
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [display, setDisplay] = useState(""),
    [regName, setRegName] = useState("");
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
  const [hasSeat, setHasSeat] = useState(false);
  const [seat, setSeat] = useState<Seat>(seatById["12A"]),
    [assigned, setAssigned] = useState<string[]>([]),
    [people, setPeople] = useState<Person[]>([]),
    [personIdx, setPersonIdx] = useState(0);
  const [tickets, setTickets] = useState<Ticket[]>([]),
    [current, setCurrent] = useState<Ticket>(seed),
    [tripTab, setTripTab] = useState("Aktiv uçuşlar"),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const [card, setCard] = useState("4242 4242 4242 4242"),
    [expiry, setExpiry] = useState("12/30"),
    [cvv, setCvv] = useState("123");
  const [token, setToken] = useState("");
  const [tripKey, setTripKey] = useState("");
  const passenger = (): Person => ({
    name: display,
    surname: regName.split(/\s+/).slice(1).join(" "),
    dob: "",
    gender: "",
    doc: "",
    email,
    phone: "",
  });
  async function login() {
    if (busy) return;
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      !password ||
      (register &&
        (!regName.trim() ||
          regName.trim().length > 150 ||
          passwordChecks(password).some(([, ok]) => !ok)))
    ) {
      setMessage("Məlumatları və şifrə tələblərini yoxla.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const { profile, accessToken } = await authenticate(
        email.trim(),
        password,
        register ? regName.trim() : undefined,
      );
      const key = "suz.trips.v2." + profile.id;
      const raw = await Storage.getItem(key);
      const saved = raw ? JSON.parse(raw) : [];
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
      setToken(accessToken);
      setTripKey(key);
      setEmail(profile.email);
      setRegName(profile.displayName);
      setDisplay(profile.displayName.split(/\s+/)[0]);
      setPassword("");
      setRegister(false);
      root("home");
    } catch (e) {
      setMessage(
        e instanceof Error && e.name === "Error"
          ? e.message
          : "Serverlə əlaqə qurulmadı. Bağlantını yoxla.",
      );
    } finally {
      setBusy(false);
    }
  }
  function logout() {
    void signOut(token).catch(() => {});
    setToken("");
    setTripKey("");
    setEmail("");
    setDisplay("");
    setRegName("");
    setPassword("");
    setTickets([]);
    setCurrent(seed);
    setPeople([]);
    setAssigned([]);
    setTripTab("Aktiv uçuşlar");
    setRegister(false);
    setOrigin("GYD");
    setDest("IST");
    setCount(1);
    setKlass("Ekonom");
    setDate(dateISO(7));
    setReturnDate(dateISO(14));
    setLeg(0);
    setCard("4242 4242 4242 4242");
    setExpiry("12/30");
    setCvv("123");
    root("auth");
  }
  const go = (p: Page) => {
    if (!token && !["intro", "auth"].includes(p)) return;
    setMessage("");
    setHistory((h) => [...h, page]);
    setPage(p);
  };
  const root = (p: Page) => {
    if (p === "home") setRound(false);
    setMessage("");
    setPicker("");
    setHistory([]);
    setPage(p);
  };
  const back = () => {
    if (busy) return;
    if (page === "auth" && !register && !history.length) {
      root("intro");
      return;
    }
    if (picker) {
      setPicker("");
      return;
    }
    if (page === "route") setRound(false);
    if (page === "auth" && register) {
      setPassword("");
      setRegister(false);
      setMessage("");
      return;
    }
    if (page === "cabin") {
      setPage("map");
      setHistory((h) => h.slice(0, -1));
      return;
    }
    if (page === "map" && assigned.length) {
      const a = assigned.slice(0, -1);
      setSeat(seatById[assigned[assigned.length - 1]]);
      setAssigned(a);
      return;
    }
    if (page === "passenger" && personIdx > 0) {
      setPersonIdx(personIdx - 1);
      setMessage("");
      return;
    }
    if (page === "passenger" && assigned.length) {
      const previous = assigned.at(-1)!;
      setSeat(seatById[previous]);
      setAssigned(assigned.slice(0, -1));
      setPage("map");
      setMessage("");
      return;
    }
    if (page === "results" && leg === 1) {
      setLeg(0);
      setFlight(outbound);
    }
    setPage(history.at(-1) ?? (token ? "home" : "auth"));
    setHistory((h) => h.slice(0, -1));
    setMessage("");
  };
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (
        !history.length &&
        !picker &&
        !["trips", "profile", "pass"].includes(page) &&
        !(page === "auth" && register)
      )
        return false;
      back();
      return true;
    });
    return () => sub.remove();
  }, [
    busy,
    history,
    page,
    picker,
    assigned,
    personIdx,
    leg,
    outbound,
    register,
  ]);
  const [here, there] = leg === 0 ? [origin, dest] : [dest, origin],
    legDate = leg === 0 ? date : returnDate;
  const minSeatIndex = Math.floor(assigned.length / count) * count;
  const blocked =
    seat.busy ||
    assigned.slice(minSeatIndex).includes(seat.id) ||
    seat.cabin !== klass;
  const firstSeat = klass === "Biznes" ? "1A" : "12A";
  const seatStep = (assigned.length % count) + 1;
  const pickSeat = () => {
    if (blocked) return;
    const a = [...assigned, seat.id];
    setAssigned(a);
    setMessage("");
    if (a.length === count * (round ? 2 : 1)) {
      setPersonIdx(0);
      if (page === "cabin") setHistory((h) => h.slice(0, -1));
      setPage("passenger");
    } else {
      const used = a.slice(Math.floor(a.length / count) * count);
      const available = seats.filter(
        (s) => s.cabin === klass && !s.busy && !used.includes(s.id),
      );
      const nextSeat =
        available.find((s) => s.row === seat.row) ?? available[0];
      setSeat(used.length && nextSeat ? nextSeat : seatById[firstSeat]);
      setPage("map");
      if (page === "cabin") setHistory((h) => h.slice(0, -1));
    }
  };
  function openRoute(mode: "round" | "reverse") {
    setRound(mode === "round");
    if (mode === "reverse") {
      setOrigin(dest);
      setDest(origin);
    }
    go("route");
  }
  const startSearch = () => {
    if (
      !validDate(date) ||
      date < dateISO(0) ||
      (round && (!validDate(returnDate) || returnDate < date))
    ) {
      setMessage("Səfər tarixlərini yoxlayın.");
      return;
    }
    setDirectOnly(true);
    setSort("Ən ucuz");
    setLeg(0);
    setAssigned([]);
    setFlight(flights[0]);
    setFare("Light");
    go(page === "route" ? "routeSummary" : "results");
  };
  const detailsNext = () => {
    if (round && leg === 0) {
      setOutbound(flight);
      setLeg(1);
      go("results");
      return;
    }
    setAssigned([]);
    setHasSeat(false);
    setSeat(seatById[firstSeat]);
    setPeople(
      Array.from({ length: count }, (_, i) =>
        i
          ? {
              name: "",
              surname: "",
              dob: "",
              gender: "",
              doc: "",
              email: "",
              phone: "",
            }
          : passenger(),
      ),
    );
    go("map");
  };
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
      const next = [...created, ...tickets];
      await Storage.setItem(tripKey, JSON.stringify(next));
      setTickets(next);
      setCurrent(created[0]);
      setTripTab("Aktiv uçuşlar");
      setCard("4242 4242 4242 4242");
      setCvv("123");
      root("pass");
    } catch {
      setMessage("Bileti cihazda saxlamaq mümkün olmadı. Yenidən cəhd edin.");
    } finally {
      setBusy(false);
    }
  };
  const openTicket = (t: Ticket) => {
    setCurrent(t);
    go(t.date < dateISO(0) ? "pastPass" : "pass");
  };
  const openPick = (key: Picker) => {
    setMessage("");
    setDateDraft(key === "return" ? returnDate : date);
    setPicker(key);
  };
  const dates = Array.from({ length: 3 }, (_, i) => shift(legDate, i - 1));
  const choices = routeFlights(here, there, legDate)
    .filter((f) => !directOnly || f.direct)
    .sort((a, b) =>
      sort === "Ən sürətli" ? a.duration - b.duration : a.price - b.price,
    );
  const upcoming = tickets
    .filter((t) => t.date >= dateISO(0))
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  function exploreCabin() {
    setCount(1);
    setRound(false);
    setLeg(0);
    setFlight(routeFlights(origin, dest, date)[0]);
    setHasSeat(true);
    setFare("Light");
    setAssigned([]);
    setPeople([passenger()]);
    setSeat(seatById[firstSeat]);
    go("map");
  }
  return {
    page,
    login,
    logout,
    directOnly,
    setDirectOnly,
    slide,
    setSlide,
    register,
    setRegister,
    email,
    setEmail,
    password,
    setPassword,
    display,
    setDisplay,
    regName,
    setRegName,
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
    sort,
    setSort,
    flight,
    setFlight,
    outbound,
    leg,
    fare,
    setFare,
    seat,
    setSeat,
    assigned,
    people,
    setPeople,
    personIdx,
    setPersonIdx,
    tickets,
    current,
    tripTab,
    setTripTab,
    message,
    setMessage,
    busy,
    card,
    setCard,
    expiry,
    setExpiry,
    cvv,
    setCvv,
    go,
    root,
    back,
    here,
    there,
    legDate,
    blocked,
    seatStep,
    pickSeat,
    startSearch,
    detailsNext,
    baseCost,
    seatCost,
    tax,
    total,
    book,
    openTicket,
    openPick,
    dates,
    choices,
    upcoming,
    exploreCabin,
    openRoute,
    hasSeat,
    setHasSeat,
  };
}
export type Journey = ReturnType<typeof useJourney>;
