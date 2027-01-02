import { ChevronRight, Plane } from "lucide-react";
import { Next, Status } from "../../shared/ui/UI";
import { percent, route, trip, type Flight } from "../../api/flights/flights";

export function FlightTable({
  items,
  capacity,
  short = false,
}: {
  items: Flight[];
  capacity: number;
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
                <td>
                  {f.time}
                  <small>
                    {f.departure.slice(0, 10)} · ID {f.id}
                  </small>
                </td>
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
                  <small>
                    {f.sold}/{capacity} yer tutulub
                  </small>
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
