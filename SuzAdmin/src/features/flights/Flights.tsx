import { FlightTable } from "./FlightTable";
import { useState } from "react";
import { Clock3, Plane, Users, Search } from "lucide-react";
import { Heading, Stat } from "../../shared/ui/UI";
import { flights, route, states, trip } from "../../api/flights/mockFlights";

export function Flights() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const clean = (s: string) =>
    s.toLocaleLowerCase("az").replace(/\s/g, "").replaceAll("ı", "i");
  const filtered = flights.filter(
    (f) =>
      (!status || status === f.status) &&
      clean([route(f), trip(f), f.code, f.gate].join(" ")).includes(
        clean(query),
      ),
  );
  return (
    <>
      <Heading
        title="Uçuşlar"
        subtitle="05 dekabr üçün uçuş cədvəli və reyslərin cari vəziyyəti."
      />
      <div className="stats filter-stats">
        {["", ...states].map((s, i) => (
          <button
            key={s}
            aria-pressed={status === s}
            onClick={() => setStatus(s)}
          >
            <Stat
              label={s || "Ümumi reys"}
              value={flights.filter((f) => !s || f.status === s).length}
              caption={
                [
                  "Bütün istiqamətlər",
                  "Cədvələ uyğun",
                  "Minik davam edir",
                  "Vaxt dəyişikliyi",
                ][i]
              }
              icon={[Plane, Clock3, Users, Clock3][i]}
              tone={i === 3 ? "warning" : ""}
            />
          </button>
        ))}
      </div>
      <label className="search">
        <Search size={18} />
        <input
          type="search"
          aria-label="Reys, şəhər və ya qapı axtar"
          placeholder="Reys, şəhər və ya qapı axtar"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <FlightTable items={filtered} />
    </>
  );
}
