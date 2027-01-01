import { useState } from "react";
import type { Flight } from "../../api/flights/flights";
import { request } from "../../api/core/client";

export function FlightStatus({
  flight,
  token,
  done,
}: {
  flight: Flight;
  token: string;
  done: () => void;
}) {
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  return (
    <details className="card">
      <summary style={{ cursor: "pointer" }}>Qapı və gecikmə statusu</summary>
      <form
        key={flight.gate + flight.status}
        className="filters"
        onSubmit={async (e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          setBusy(true);
          try {
            await request("/flights/" + flight.id + "/status", {
              token,
              body: { gate: data.get("gate"), delayed: data.has("delayed") },
            });
            setMessage("Yadda saxlanıldı");
            done();
          } catch {
            setMessage("Yeniləmə alınmadı.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Qapı{" "}
          <input
            required
            name="gate"
            maxLength={16}
            defaultValue={flight.gate}
          />
        </label>
        <label>
          <input
            type="checkbox"
            name="delayed"
            defaultChecked={flight.status === "Gecikir"}
          />{" "}
          Gecikir
        </label>
        <button className="btn primary" disabled={busy}>
          Yadda saxla
        </button>
        <span role="status">{message}</span>
      </form>
    </details>
  );
}
