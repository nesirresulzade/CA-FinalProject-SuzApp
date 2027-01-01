import { useState } from "react";
import { permissions } from "../../api/team/team";
import { request } from "../../api/core/client";
export function CreateForm({
  token,
  flight,
  done,
}: {
  token: string;
  flight: boolean;
  done: () => void;
}) {
  const [error, set] = useState(""),
    [busy, wait] = useState(false);
  const fields = flight
    ? {
        code: "Reys nömrəsi",
        from: "Haradan · IATA",
        to: "Haraya · IATA",
        airline: "Aviaşirkət",
        aircraft: "Təyyarə",
        terminal: "Terminal",
        gate: "Qapı",
        departure: "Uçuş · cihaz vaxtı",
        arrival: "Eniş · cihaz vaxtı",
        economy: "Ekonom ₼",
        business: "Biznes ₼",
      }
    : { name: "Ad və soyad", email: "E-poçt", password: "İlkin şifrə" };
  return (
    <details className="card">
      <summary style={{ cursor: "pointer" }}>
        {flight ? "Yeni reys" : "Yeni əməkdaş"}
      </summary>
      <form
        style={{
          display: "grid",
          gap: 12,
          gridTemplateColumns: "repeat(auto-fit,minmax(185px,1fr))",
          padding: 16,
        }}
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const d = Object.fromEntries(new FormData(form));
          wait(true);
          try {
            await request(flight ? "/flights" : "/members", {
              token,
              body: flight
                ? {
                    ...d,
                    from: String(d.from).toUpperCase(),
                    to: String(d.to).toUpperCase(),
                    departure: new Date(String(d.departure)).toISOString(),
                    arrival: new Date(String(d.arrival)).toISOString(),
                    direct: !!d.direct,
                    economy: Number(d.economy),
                    business: Number(d.business),
                  }
                : { ...d, active: true },
            });
            form.reset();
            set("");
            done();
          } catch {
            set("Məlumatlar saxlanmadı. Xanaları yoxlayın.");
          } finally {
            wait(false);
          }
        }}
      >
        {Object.entries(fields).map(([name, label]) => (
          <label key={name}>
            {label}
            <input
              style={{ display: "block", width: "100%", padding: 10 }}
              required
              name={name}
              type={
                ["departure", "arrival"].includes(name)
                  ? "datetime-local"
                  : ["business", "economy"].includes(name)
                    ? "number"
                    : ["email", "password"].includes(name)
                      ? name
                      : "text"
              }
              step="any"
            />
          </label>
        ))}
        {flight ? (
          <label>
            <input type="checkbox" defaultChecked name="direct" /> Birbaşa uçuş
          </label>
        ) : (
          <select name="role" defaultValue="Dəstək operatoru">
            {Object.keys(permissions).map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        )}
        <button disabled={busy} className="btn primary">
          Əlavə et
        </button>
        {error}
      </form>
    </details>
  );
}
