import { useState } from "react";
import type { Flight } from "../../api/flights/flights";
import { request } from "../../api/core/client";
import { Editor } from "../../shared/ui/Editor";

export function FlightStatus({
  flight,
  token,
  done,
}: {
  flight: Flight;
  token: string;
  done: (message: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="btn" onClick={() => setOpen(true)}>
        Qapı və gecikmə statusu
      </button>
      {open && (
        <Editor
          title={flight.code + " · Qapı və gecikmə"}
          close={() => setOpen(false)}
          save={async (data) => {
            await request("/flights/" + flight.id + "/status", {
              token,
              body: { gate: data.get("gate"), delayed: data.has("delayed") },
            });
            setOpen(false);
            done("Qapı və gecikmə statusu yeniləndi.");
          }}
        >
          <label>
            Qapı
            <input
              required
              name="gate"
              maxLength={16}
              defaultValue={flight.gate}
            />
          </label>
          <label className="check">
            <input
              type="checkbox"
              name="delayed"
              defaultChecked={flight.status === "Gecikir"}
            />
            Gecikir
          </label>
        </Editor>
      )}
    </>
  );
}
