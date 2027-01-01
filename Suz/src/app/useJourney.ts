import { useEffect, useState } from "react";
import { BackHandler } from "react-native";
import { loadCatalog } from "../api/airports/catalog";
import { dateISO, seatById, Ticket, cities } from "../shared/model";
import { activeTrip } from "../api/trips/tickets";
import {
  useFlightSearch,
  type Picker,
} from "../features/flights/useFlightSearch";
import { useSeatSelection } from "../features/cabin/useSeatSelection";
import { useTrips } from "../features/trips/useTrips";
import { useCheckout } from "../features/checkout/useCheckout";
import type { Profile } from "../api/profile/getProfile";
import { validDate } from "../shared/dates";
import type { Person } from "../api/checkout/booking";
export type Page =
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
export function useJourney(
  profile: Profile,
  logout: () => void,
  token: string,
) {
  const [page, setPage] = useState<Page>("home"),
    [history, setHistory] = useState<Page[]>([]),
    [message, setMessage] = useState("");
  const { displayName: regName, email } = profile;
  const display = regName.split(/\s+/)[0];
  const search = useFlightSearch(token);
  const {
    origin,
    setOrigin,
    dest,
    setDest,
    date,
    returnDate,
    round,
    setRound,
    count,
    setCount,
    klass,
    picker,
    setPicker,
    setDateDraft,
    setDirectOnly,
    setSort,
    flight,
    setFlight,
    outbound,
    setOutbound,
    leg,
    setLeg,
    setFare,
  } = search;
  const selection = useSeatSelection(
    klass,
    count,
    round,
    token,
    round ? outbound : flight,
    flight,
    page,
  );
  const { assigned, setAssigned, setSeat, setHasSeat, firstSeat } = selection;
  const trips = useTrips(token, page);
  const { setCurrent } = trips;
  const [, refreshCatalog] = useState(0);
  useEffect(() => {
    if (page !== "home" && page !== "route") return;
    let live = true;
    setFlight(undefined);
    setOutbound(undefined);
    setFare("Light");
    const refresh = () =>
      loadCatalog(() => live)
        .then(() => {
          if (!live) return;
          const codes = Object.keys(cities);
          const next = cities[origin]
            ? origin
            : (codes.find((c) => c !== dest) ?? codes[0]);
          if (next !== origin) setOrigin(next);
          if (!cities[dest] || dest === next)
            setDest(codes.find((c) => c !== next) ?? "");
          refreshCatalog((v) => v + 1);
        })
        .catch(() => {
          if (live) setMessage("Kataloq yenilənmədi. Bağlantını yoxlayın.");
        });
    void refresh();
    const timer = setInterval(refresh, 30000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [page, origin, dest]);
  const payment = useCheckout(
    search,
    assigned,
    trips.save,
    () => root("pass"),
    setMessage,
    (changed) => {
      if (changed) {
        root("home");
        setMessage(
          "Reys və ya tarif dəyişib. Yenilənmiş təklifi seçmək üçün axtarışı təkrarlayın.",
        );
        return;
      }
      setAssigned([]);
      setHasSeat(false);
      setPage("map");
      setHistory((h) => h.filter((p) => p !== "passenger" && p !== "map"));
      setMessage(
        "Oturacaq artıq boş deyil və ya bronun vaxtı bitib. Yenidən seçin.",
      );
    },
  );
  const { personIdx, setPersonIdx, setPeople, busy } = payment;
  const passenger = (): Person => ({
    name: display,
    surname: regName.split(/\s+/).slice(1).join(" "),
    dob: "",
    gender: "",
    doc: "",
    email,
    phone: "",
  });
  const go = (p: Page) => {
    setMessage("");
    setHistory((h) => [...h, page]);
    setPage(p);
  };
  const root = (p: Page) => {
    if (p === "home") {
      setRound(false);
      setLeg(0);
      setAssigned([]);
    }
    setMessage("");
    setPicker("");
    setHistory([]);
    setPage(p);
  };
  const back = async () => {
    if (busy) return;
    if (page === "pay" && !(await payment.abandon())) return;
    if (picker) {
      setPicker("");
      return;
    }
    if (page === "route") setRound(false);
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
      setFare(search.outFare);
    }
    setPage(history.at(-1) ?? "home");
    setHistory((h) => h.slice(0, -1));
    setMessage("");
  };
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (
        !history.length &&
        !picker &&
        !["trips", "profile", "pass"].includes(page)
      )
        return false;
      back();
      return true;
    });
    return () => sub.remove();
  }, [busy, history, page, picker, assigned, personIdx, leg, outbound]);
  function pickSeat() {
    const next = selection.reserve();
    if (!next) return;
    setMessage("");
    if (next === "passenger") setPersonIdx(0);
    if (page === "cabin") setHistory((h) => h.slice(0, -1));
    setPage(next);
  }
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
      !cities[origin] ||
      !cities[dest] ||
      origin === dest ||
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
    setFlight(undefined);
    setOutbound(undefined);
    setFare("Light");
    go(page === "route" ? "routeSummary" : "results");
  };
  const detailsNext = () => {
    if (round && leg === 0) {
      setOutbound(flight);
      search.setOutFare(search.fare);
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
  const openTicket = (t: Ticket) => {
    setCurrent(t);
    go(activeTrip(t) ? "pass" : "pastPass");
  };
  const openPick = (key: Picker) => {
    setMessage("");
    setDateDraft(key === "return" ? returnDate : date);
    setPicker(key);
  };
  function exploreCabin() {
    setCount(1);
    setRound(false);
    setLeg(0);
    const candidate = search.routeFlights(origin, dest, date)[0];
    if (!candidate) {
      go("results");
      return;
    }
    setFlight(candidate);
    setHasSeat(true);
    setFare("Light");
    setAssigned([]);
    setPeople([passenger()]);
    setSeat(seatById[firstSeat]);
    go("map");
  }
  return {
    ...search,
    ...selection,
    seatFare: round && assigned.length < count ? search.outFare : search.fare,
    ...payment,
    ...trips,
    page,
    logout,
    display,
    regName,
    email,
    message,
    setMessage,
    go,
    root,
    back,
    pickSeat,
    startSearch,
    detailsNext,
    openTicket,
    openPick,
    exploreCabin,
    openRoute,
  };
}
export type Journey = ReturnType<typeof useJourney>;
