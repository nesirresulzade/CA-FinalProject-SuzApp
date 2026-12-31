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
              {[
                "Reys",
                "Marşrut",
                "Uçuş saatı",
                "Qapı",
                "Doluluq",
                "Status",
                "",
              ].map((k) => (
                <th key={k}>{k}</th>
              ))}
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
                    <span
                      className={"airline " + f.code.split(" ")[0]}
                      aria-hidden="true"
                    >
                      <Plane size={17} />
                    </span>
                    {f.code}
                  </a>
                </td>
                <td>
                  <b>{route(f)}</b>
                  <small>{trip(f)}</small>
                </td>
                <td>{f.time}</td>
                <td>
                  <span className="gate">{f.gate}</span>
                </td>
                <td>
                  <div className="load">
                    <progress
                      max={capacity}
                      value={f.sold}
                      aria-label={f.code + " doluluğu"}
                    />
                    {percent((f.sold / capacity) * 100)}
                  </div>
                </td>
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
  const [highlight, setHighlight] = useState<number | null>(null);
  const points = sales.map((v, i) => [i * 100, 100 - v]);
  const path = points
    .map(([x, y], i) =>
      i
        ? "C" +
          (x - 60) +
          " " +
          points[i - 1][1] +
          " " +
          (x - 40) +
          " " +
          y +
          " " +
          x +
          " " +
          y
        : "M" + x + " " + y,
    )
    .join(" ");
  return (
    <section className="card sales">
      <header>
        <h2>Bilet satışı</h2>
        <span className="muted">Son 7 gün</span>
      </header>
      <div className="plot" aria-label="Günlər üzrə bilet satışı">
        {[0, 25, 50, 75, 100].map((n) => (
          <div className="grid-line" key={n} style={{ bottom: n + "%" }}>
            <span>{n}</span>
          </div>
        ))}
        <svg
          viewBox="0 0 600 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="salesFill" x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="#4388f9" stopOpacity=".33" />
              <stop offset="1" stopColor="#4388f9" stopOpacity=".015" />
            </linearGradient>
          </defs>
          <path d={path + " L600 100H0Z"} fill="url(#salesFill)" />
          <path
            d={path}
            fill="none"
            stroke="var(--action)"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
          />
        </svg>
        {sales.map((n, i) => (
          <button
            key={i}
            aria-label={days[i] + ", " + n + " bilet"}
            className={"point" + (highlight === i ? " highlight" : "")}
            onPointerEnter={() => setHighlight(i)}
            onPointerLeave={() => setHighlight(null)}
            onFocus={() => setHighlight(i)}
            onBlur={() => setHighlight(null)}
            onClick={() => setHighlight(i)}
            style={{
              left: (i * 100) / (sales.length - 1) + "%",
              bottom: n + "%",
            }}
          >
            <b>{n}</b>
          </button>
        ))}
        {days.map((d, i) => (
          <small key={d} style={{ left: (i * 100) / (sales.length - 1) + "%" }}>
            {d}
          </small>
        ))}
      </div>
    </section>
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
          <img src="/horizon.jpg" alt="" />
          <div>
            <div className="spread">
              <span>Növbəti uçuş</span>
              <ArrowUpRight size={21} />
            </div>
            <div className="airports">
              <div>
                <strong>{next.from}</strong>
                {cities[next.from]}
              </div>
              <div className="path">
                <Plane size={23} />
              </div>
              <div>
                <strong>{next.to}</strong>
                {cities[next.to]}
              </div>
            </div>
            <div className="manifest">
              <div>
                Reys<b>{next.code}</b>
              </div>
              <div>
                Uçuş<b>{next.time}</b>
              </div>
              <div>
                Qapı<b>{next.gate}</b>
              </div>
              <span>
                Reysə bax <ChevronRight size={16} />
              </span>
            </div>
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
        <section className="card distribution">
          <h2>Gəlirin bölgüsü</h2>
          <p>Təyinat şəhəri üzrə satış məbləği</p>
          <div className="shares" aria-hidden="true">
            {rows.map((r) => (
              <span key={r.name} style={{ flex: r.count }} />
            ))}
          </div>
          {rows.map((r) => (
            <div key={r.name} className="line">
              <span className="key">{r.name}</span>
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
