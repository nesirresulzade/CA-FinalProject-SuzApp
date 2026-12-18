import { useState } from "react";
import {
  ArrowUpRight,
  Armchair,
  ChartNoAxesCombined,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Plane,
  PlaneTakeoff,
  Ticket,
  Users,
  ChartPie,
  Search,
} from "lucide-react";
import { Heading, Next, Stat, Status } from "../components/UI";
import {
  capacity,
  cities,
  days,
  flights,
  money,
  percent,
  route,
  sales,
  sold,
  states,
  trip,
  type Flight,
} from "../data/flights";

function FlightTable({
  items,
  short = false,
}: {
  items: Flight[];
  short?: boolean;
}) {
  return (
    <div className="card table-card">
      <header>
        <h2>{short ? "Yaxın reyslər" : "Bütün reyslər"}</h2>
        {short ? (
          <Next text="Uçuşlar" href="#flights" />
        ) : (
          <span className="muted">{items.length} reys</span>
        )}
      </header>
      <div className="scroll">
        <table className="flight-table">
          <thead>
            <tr>
              {["Reys", "Marşrut", "Uçuş saatı", "Qapı", "Status", ""].map(
                (k) => (
                  <th key={k}>{k}</th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {items.map((f) => (
              <tr
                key={f.id}
                onClick={() => (location.hash = "flight/" + f.id)}
                className="selectable"
              >
                <td>
                  <a href={"#flight/" + f.id}>
                    <Plane size={16} />
                    {f.code}
                  </a>
                </td>
                <td>
                  <b>{route(f)}</b>
                  <small>{trip(f)}</small>
                </td>
                <td>{f.time}</td>
                <td>{f.gate}</td>
                <td>
                  <Status value={f.status} />
                </td>
                <td>
                  <ChevronRight size={18} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!items.length && (
        <p className="empty">Bu seçimə uyğun reys tapılmadı.</p>
      )}
    </div>
  );
}
function Chart() {
  return (
    <div className="card sales">
      <header>
        <h2>Satış qrafiki</h2>
        <span className="muted">Bilet sayı</span>
      </header>
      <div
        className="plot"
        role="img"
        aria-label={days
          .map((d, i) => d + " " + sales[i] + " bilet")
          .join(", ")}
      >
        {[100, 50, 0].map((n) => (
          <div key={n} className="grid-line" style={{ bottom: n + "%" }}>
            <span>{n}</span>
          </div>
        ))}
        {sales.map((count, i) => (
          <div
            className="bar-wrap"
            key={days[i]}
            title={days[i] + " · " + count + " bilet"}
          >
            <div className="bar" style={{ height: count + "%" }}>
              <b>{count}</b>
            </div>
            <small>{days[i]}</small>
          </div>
        ))}
      </div>
    </div>
  );
}
export function Overview() {
  const next = flights[0];
  return (
    <>
      <Heading
        title="Əməliyyat icmalı"
        subtitle="Uçuşlar, rezervasiyalar və kabin doluluğu bir baxışda."
      />
      <div className="stats">
        <Stat
          label="Bu gün uçuşlar"
          value={flights.length}
          caption="4 gediş · 1 gəliş"
          icon={PlaneTakeoff}
        />
        <Stat
          label="Rezerv edilmiş yerlər"
          value={sold}
          caption={flights.length * capacity + " yer üzrə"}
          icon={Armchair}
        />
        <Stat
          label="Orta doluluq"
          value={percent((100 * sold) / (capacity * flights.length))}
          caption="5 reysin ortalaması"
          icon={ChartPie}
        />
        <Stat
          label="Gecikən reyslər"
          value={flights.filter((f) => f.status === "Gecikir").length}
          caption="VF 182 · Bakı → Ankara"
          tone="warning"
          icon={Clock3}
        />
      </div>
      <div className="charts">
        <Chart />
        <a className="card next-flight" href={"#flight/" + next.id}>
          <img src="/window.svg" alt="" />
          <div>
            <label>Növbəti uçuş</label>
            <h2>{route(next)}</h2>
            <p>{trip(next)}</p>
            <span>
              {next.code} · {next.time} · {next.gate}
            </span>
            <strong>
              Reysə bax <ArrowUpRight size={17} />
            </strong>
          </div>
        </a>
      </div>
      <FlightTable short items={flights.slice(0, 3)} />
    </>
  );
}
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
          placeholder="Reys, şəhər və ya qapı axtar"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <FlightTable items={filtered} />
    </>
  );
}
export function Revenue() {
  const avg = 180;
  const rows = Object.entries(cities)
    .map(([code, name]) => ({
      name,
      count: flights
        .filter((f) => f.to === code)
        .reduce((n, f) => n + f.sold, 0),
    }))
    .sort((a, b) => b.count - a.count);
  return (
    <>
      <Heading
        title="Gəlir və tələbat"
        subtitle="Bilet satışından daxilolmalar və istiqamətlər üzrə sərnişin tələbatı."
      />
      <div className="stats three">
        <Stat
          label="Ümumi gəlir"
          icon={ChartNoAxesCombined}
          value={money(sold * avg)}
          caption="5 reys üzrə bilet satışı"
        />
        <Stat
          label="Satılmış oturacaq"
          icon={Ticket}
          value={sold}
          caption="Bütün istiqamətlər üzrə"
        />
        <Stat
          label="Orta bilet qiyməti"
          icon={CircleDollarSign}
          value={money(avg)}
          caption="Bir sərnişinə düşən gəlir"
        />
      </div>
      <div className="charts reports">
        <section className="card">
          <h2>İstiqamətlər üzrə tələbat</h2>
          <p>Satılmış oturacaqların sayı</p>
          {rows.map((r) => (
            <div className="demand" key={r.name}>
              <div>
                <b>{r.name}</b>
                <strong>{r.count}</strong>
              </div>
              <div className="track">
                <div style={{ width: (r.count / rows[0].count) * 100 + "%" }} />
              </div>
            </div>
          ))}
          <div className="top-route">
            <PlaneTakeoff size={18} /> Ən çox tələbat · {rows[0].name} ·{" "}
            {percent((100 * rows[0].count) / sold)}
          </div>
        </section>
        <section className="card">
          <h2>Gəlirin bölgüsü</h2>
          <p>Təyinat şəhəri üzrə satış məbləği</p>
          {rows.map((r) => (
            <div key={r.name} className="line">
              <span>{r.name}</span>
              <b>{money(avg * r.count)}</b>
            </div>
          ))}
          <div className="line total">
            Yekun <strong>{money(avg * sold)}</strong>
          </div>
        </section>
      </div>
    </>
  );
}
