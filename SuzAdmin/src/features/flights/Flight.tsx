import { type Booking, type CabinSnapshot } from "../../api/tickets/tickets";

import { Plane, ArrowRight, Armchair } from "lucide-react";
import { Heading, Status } from "../../shared/ui/UI";
import { money, percent, route, type Flight } from "../../api/flights/flights";

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="fact">
      <label>{label}</label>
      <b>{value}</b>
    </div>
  );
}
const labels = { available: "Boş", held: "Müvəqqəti bron", sold: "Satılıb" };
export function FlightPage({
  flight: f,
  cabin,
  refresh,
  refreshing,
}: {
  flight: Flight;
  cabin: CabinSnapshot;
  refresh: () => void;
  refreshing?: boolean;
}) {
  const { seats } = cabin;
  const capacity = seats.length;
  const occupied = seats.filter((s) => s.status !== "available");
  const held = occupied.filter((s) => s.status === "held").length;
  const pct = (occupied.length * 100) / capacity;
  return (
    <>
      <Heading
        title={f.code + " / " + f.origin + " → " + f.destination}
        subtitle={f.departure.slice(0, 10) + " · Reys ID " + f.id}
        back="#flights"
      />
      <div className="card facts">
        <Fact label="Marşrut" value={route(f)} />
        <Fact label="Təyyarə" value={f.aircraft} />
        <Fact label="Uçuş" value={f.time} />
        <Fact label="Qapı" value={f.gate} />
        <Status value={f.status} />
      </div>
      <section className="card cabin">
        <header>
          <h2>
            Kabin xəritəsi · {occupied.length}/{capacity} yer tutulub
          </h2>
          <div className="legend">
            <span>Boş</span>
            <span>Satılıb</span>
            <span>Müvəqqəti bron</span>
          </div>
        </header>
        <div className="scroll">
          <div className="plane-body">
            <div className="nose">
              <Plane size={28} />
            </div>
            <div className="rows">
              {Array.from({ length: seats.length / 6 }, (_, i) => (
                <div className="seat-row" key={i}>
                  {seats.slice(i * 6, i * 6 + 6).map((s, j) => (
                    <div key={s.code}>
                      {j === 3 && <small>{i + 1}</small>}
                      <span
                        role="img"
                        aria-label={s.code + " · " + labels[s.status]}
                        title={s.code + " · " + labels[s.status]}
                        className={"seat-cell " + s.status}
                      >
                        {s.code.slice(-1)}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <div className="split">
        <section className="card capacity">
          <div className="manage-bar">
            <h2>Kabin doluluğu</h2>
            <button className="btn" disabled={refreshing} onClick={refresh}>
              {refreshing ? "Yenilənir…" : "Yenilə"}
            </button>
          </div>
          <small>
            Son yoxlama ·{" "}
            {new Date(cabin.asOf).toLocaleTimeString("az-AZ", {
              timeZone: "Asia/Baku",
            })}{" "}
            · Bakı vaxtı · Hər 15 saniyədə yenilənir
          </small>
          <strong>{percent(pct)}</strong>
          <div className="track">
            <div style={{ width: pct + "%" }} />
          </div>
          <div className="spread">
            <span>{occupied.length - held} satılıb</span>
            <span>{held} bron</span>
            <span>{capacity - occupied.length} boş</span>
          </div>
        </section>
        <section className="card reservation">
          <h2>Bronlar və biletlər · {occupied.length}</h2>
          {!occupied.length && (
            <p>
              Bu reysdə bron və satılmış bilet yoxdur. Bütün {capacity} yer
              boşdur.
            </p>
          )}
          {occupied.map((place) => (
            <div className="line" key={place.code}>
              <b>{place.code}</b>
              {place.status === "sold" ? (
                <>
                  <span>{place.ticket.name}</span>
                  <a
                    className="next"
                    href={"#ticket/" + f.id + "/" + place.code}
                  >
                    Bileti aç <ArrowRight size={16} />
                  </a>
                </>
              ) : (
                <span>Müvəqqəti bron</span>
              )}
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
export function TicketPage({ booking: b }: { booking: Booking }) {
  const fare = b.supplement,
    extra = b.seatFee,
    business = parseInt(b.seat) <= 2;
  return (
    <>
      <Heading
        back={"#flight/" + b.id + "/" + b.seat}
        title={b.ref}
        subtitle={"Sifariş detalları · " + b.departure.slice(0, 10)}
      />
      <div className="split ticket-grid">
        <div className="stack">
          <section className="card pass">
            <header>
              <label>Süz / Rezervasiya</label>
              <Status value="Təsdiqlənib" />
            </header>
            <div className="airports">
              <div>
                <strong>{b.from}</strong>
                {b.origin}
              </div>
              <div className="path">
                <Plane size={28} />
              </div>
              <div>
                <strong>{b.to}</strong>
                {b.destination}
              </div>
            </div>
            <div className="facts">
              <Fact label="Reys" value={b.code} />
              <Fact label="Uçuş saatı" value={b.time} />
              <Fact label="Qapı" value={b.gate} />
              <Fact label="Oturacaq" value={b.seat} />
            </div>
          </section>
          <section className="card">
            <h2>Sərnişin</h2>
            <div className="line">
              <b>{b.name}</b>
              <Armchair size={20} />
            </div>
            <div className="facts">
              <Fact label="Sinif" value={business ? "Biznes" : "Ekonom"} />
              <Fact label="Tarif" value={b.fare} />
              <Fact label="Oturacaq" value={b.seat} />
            </div>
          </section>
        </div>
        <section className="card costs">
          <h2>Ödəniş xülasəsi</h2>
          {Object.entries({
            Bilet: b.price,
            "Tarif əlavəsi": fare,
            "Oturacaq seçimi": extra,
            Vergilər: b.tax,
            Yekun: b.price + fare + extra + b.tax,
          }).map(([k, v]) => (
            <div className="line" key={k}>
              {k}
              <b>{money(v)}</b>
            </div>
          ))}
          <a className="btn primary" href={"#flight/" + b.id + "/" + b.seat}>
            Reysə qayıt
          </a>
        </section>
      </div>
    </>
  );
}
