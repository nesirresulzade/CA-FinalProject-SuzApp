import { FlightTable } from "./FlightTable";
import { useState } from "react";
import { Clock3, Plane, Users, Search } from "lucide-react";
import { Heading, Stat } from "../../shared/ui/UI";
import { type Flight, route, states, trip } from "../../api/flights/flights";

export function Flights({
  flights,
  capacity,
}: {
  flights: Flight[];
  capacity: number;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const clean = (s: string) =>
    s.toLocaleLowerCase("az").replace(/\s/g, "").replaceAll("ı", "i");
  const filtered = flights.filter(
    (f) =>
      (!status || status === f.status) &&
      clean([route(f), trip(f), f.code, f.id, f.gate].join(" ")).includes(
        clean(query),
      ),
  );
  return (
    <>
      <Heading
        title="Uçuşlar"
        subtitle="Seçilmiş tarix üçün uçuş cədvəli və reyslərin cari vəziyyəti."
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
                  "Uçuş başlayıb",
                ][i]
              }
              icon={[Plane, Clock3, Users, Clock3, Plane][i]}
              tone={i === 3 ? "warning" : ""}
            />
          </button>
        ))}
      </div>
      <label className="search">
        <Search size={18} />
        <input
          type="search"
          aria-label="Reys, ID, şəhər və ya qapı axtar"
          placeholder="Reys, ID, şəhər və ya qapı axtar"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <FlightTable capacity={capacity} items={filtered} />
    </>
  );
}
