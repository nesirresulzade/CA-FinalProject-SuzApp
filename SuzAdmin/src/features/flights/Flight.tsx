import { type Booking } from "../../api/tickets/tickets";
import { useState } from "react";
import { Plane, ArrowRight, Armchair } from "lucide-react";
import { Heading, Status } from "../../shared/ui/UI";
import { money, route, type Flight } from "../../api/flights/flights";

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="fact">
      <label>{label}</label>
      <b>{value}</b>
    </div>
  );
}
export function FlightPage({
  flight: f,
  bookings,
  seats,
  seat,
}: {
  flight: Flight;
  bookings: Map<string, Booking>;
  seats: string[];
  seat?: string;
}) {
  const capacity = seats.length;
  const [selected, select] = useState(
    seat && bookings.has(seat)
      ? seat
      : (bookings.keys().next().value ?? seats[0]),
  );
  const booking = bookings.get(selected);
  const pct = Math.round((bookings.size * 100) / capacity);
  return (
    <>
      <Heading
        title={f.code + " / " + f.origin + " → " + f.destination}
        subtitle={f.departure.slice(0, 10) + " · Uçuş detalları"}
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
          <h2>Kabin xəritəsi</h2>
          <div className="legend">
            <span>Boş</span>
            <span>Rezerv edilib</span>
            <span>Seçilmiş</span>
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
                    <div key={s}>
                      {j === 3 && <small>{i + 1}</small>}
                      <button
                        aria-label={
                          s +
                          " · " +
                          (bookings.has(s) ? "Rezerv edilib" : "Boş")
                        }
                        title={s}
                        onClick={() => select(s)}
                        className={bookings.has(s) ? "booked" : ""}
                        aria-pressed={selected === s}
                      >
                        {s.slice(-1)}
                      </button>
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
          <h2>Kabin doluluğu</h2>
          <strong>{pct}%</strong>
          <div className="track">
            <div style={{ width: pct + "%" }} />
          </div>
          <div className="spread">
            <span>{bookings.size} rezerv edilib</span>
            <span>{capacity - bookings.size} boş</span>
          </div>
        </section>
        <section className="card reservation">
          <h2>{booking ? "Seçilmiş sifariş" : "Boş oturacaq"}</h2>
          {booking ? (
            <>
              <h3>{booking.name}</h3>
              <p>
                {booking.ref} · {selected} · {booking.fare}
              </p>
              {!booking.held && (
                <a
                  className="btn primary"
                  href={"#ticket/" + f.id + "/" + selected}
                >
                  Bileti aç <ArrowRight size={17} />
                </a>
              )}
            </>
          ) : (
            <>
              <h3>{selected}</h3>
              <p>Bu oturacaq üçün rezervasiya yoxdur.</p>
            </>
          )}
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
