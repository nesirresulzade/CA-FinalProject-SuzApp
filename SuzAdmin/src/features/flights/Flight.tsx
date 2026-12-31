import {
  reservations,
  seats,
  type Booking,
} from "../../api/tickets/mockTickets";
import { useState } from "react";
import { Plane, ArrowRight, Armchair } from "lucide-react";
import { Heading, Status } from "../../shared/ui/UI";
import {
  capacity,
  cities,
  day,
  money,
  route,
  type Flight,
} from "../../api/flights/mockFlights";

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
  seat,
}: {
  flight: Flight;
  seat?: string;
}) {
  const bookings = reservations(f);
  const [selected, select] = useState(
    seat && bookings.has(seat) ? seat : f.seat,
  );
  const booking = bookings.get(selected);
  const pct = Math.round((f.sold * 100) / capacity);
  return (
    <>
      <Heading
        title={f.code + " / " + cities[f.from] + " → " + cities[f.to]}
        subtitle={day + " · Uçuş detalları"}
        back="#flights"
      />
      <div className="card facts">
        <Fact label="Marşrut" value={route(f)} />
        <Fact label="Təyyarə" value="Airbus A320" />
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
              {Array.from({ length: 24 }, (_, i) => (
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
            <span>{f.sold} rezerv edilib</span>
            <span>{capacity - f.sold} boş</span>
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
              <a
                className="btn primary"
                href={"#ticket/" + f.id + "/" + selected}
              >
                Bileti aç <ArrowRight size={17} />
              </a>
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
  const fare = { Light: 0, Standard: 36, Flex: 96 }[b.fare];
  const business = parseInt(b.seat) <= 2;
  const extra =
    b.fare === "Flex"
      ? 0
      : business
        ? 45
        : parseInt(b.seat) === 10
          ? 24
          : b.fare === "Standard"
            ? 0
            : 12;
  return (
    <>
      <Heading
        back={"#flight/" + b.id + "/" + b.seat}
        title={b.ref}
        subtitle={"Sifariş detalları · " + day}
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
                {cities[b.from]}
              </div>
              <div className="path">
                <Plane size={28} />
              </div>
              <div>
                <strong>{b.to}</strong>
                {cities[b.to]}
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
            Vergilər: 24,
            Yekun: b.price + fare + extra + 24,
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
