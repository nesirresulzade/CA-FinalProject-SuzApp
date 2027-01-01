import { FlightTable } from "../flights/FlightTable";
import { useState } from "react";
import {
  ArrowUpRight,
  Armchair,
  ChevronRight,
  Clock3,
  Plane,
  PlaneTakeoff,
  ChartPie,
} from "lucide-react";
import { Heading, Stat } from "../../shared/ui/UI";
import { type Flight, percent } from "../../api/flights/flights";

function Chart({
  series,
}: {
  series: import("../../api/overview/overview").Sales;
}) {
  const sales = series.map((x) => x.count),
    days = series.map((x) => x.day),
    max = Math.max(4, Math.ceil(Math.max(...sales) / 4) * 4);
  const [highlight, setHighlight] = useState<number | null>(null);
  const points = sales.map((v, i) => [i * 100, 100 - (v * 100) / max]);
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
            <span>{(n * max) / 100}</span>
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
              bottom: (n * 100) / max + "%",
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
export function Overview({
  flights,
  series,
  capacity,
}: {
  flights: Flight[];
  series: import("../../api/overview/overview").Sales;
  capacity: number;
}) {
  const sold = flights.reduce((n, f) => n + f.sold, 0);
  const next = flights.find((f) => f.status !== "Uçub");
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
          caption="Bakı vaxtı ilə"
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
          value={percent((100 * sold) / Math.max(1, capacity * flights.length))}
          caption="Bütün reyslər üzrə"
          icon={ChartPie}
        />
        <Stat
          label="Gecikən reyslər"
          value={flights.filter((f) => f.status === "Gecikir").length}
          caption="Cari vəziyyət"
          tone="warning"
          icon={Clock3}
        />
      </div>
      <div className="charts">
        <Chart series={series} />
        {!next ? (
          <section className="card">Bu gün üçün növbəti uçuş yoxdur.</section>
        ) : (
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
                  {next.origin}
                </div>
                <div className="path">
                  <Plane size={23} />
                </div>
                <div>
                  <strong>{next.to}</strong>
                  {next.destination}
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
        )}
      </div>
      <FlightTable
        capacity={capacity}
        short
        items={flights.filter((f) => f.status !== "Uçub").slice(0, 3)}
      />
    </>
  );
}
