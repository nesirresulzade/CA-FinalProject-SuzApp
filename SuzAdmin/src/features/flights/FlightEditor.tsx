import { useState } from "react";
import { request } from "../../api/core/client";
import { useResource } from "../../api/core/useResource";
import type { Airport, CatalogProps } from "../../api/catalog/catalog";
import type { Flight } from "../../api/flights/flights";
import { Editor, Price } from "../../shared/ui/Editor";

function localTime(iso: string) {
  const instant = new Date(iso);
  return new Date(instant.getTime() - instant.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
function bakuDay(iso: string) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Baku" }).format(
    new Date(iso),
  );
}
type Props = CatalogProps & {
  flight?: Flight;
  date: string;
  done: (note: string, day?: string) => void;
};

export function FlightEditor({ flight, token, expire, date, done }: Props) {
  const [editing, open] = useState<Flight | null>();
  const airports = useResource<Airport[]>(
    editing === undefined ? "" : "/airports",
    token,
    expire,
  );
  if (editing === undefined)
    return (
      <button className="btn primary" onClick={() => open(flight ?? null)}>
        {flight ? "Reysi və qiymətləri idarə et" : "+ Yeni reys"}
      </button>
    );
  if (!airports?.value)
    return (
      <div className="manage-bar">
        {airports?.error ?? "Hava limanları yüklənir…"}
        <button className="btn" onClick={() => open(undefined)}>
          Geri
        </button>
      </div>
    );
  const list = airports.value.filter((a) => a.active);
  return (
    <Editor
      title={editing ? editing.code + " · Reys və qiymətlər" : "Yeni reys"}
      close={() => open(undefined)}
      warning="Reys satışdan çıxarılacaq. Arxivdən bərpa edə bilərsiniz. Aktiv bron və ya satılmış bilet varsa, reys silinmir."
      remove={
        editing
          ? async () => {
              await request(
                "/flights/" +
                  editing.id +
                  "?version=" +
                  encodeURIComponent(editing.version),
                { token, method: "DELETE" },
              );
              open(undefined);
              location.hash = "flights";
              done("Reys arxivə köçürüldü.", bakuDay(editing.departure));
            }
          : undefined
      }
      save={async (data) => {
        const d = Object.fromEntries(data);
        const departure = new Date(String(d.departure)).toISOString();
        const body = {
          ...d,
          departure,
          arrival: new Date(String(d.arrival)).toISOString(),
          version: editing?.version,
          direct: data.has("direct"),
          economy: Number(d.economy),
          business: Number(d.business),
          tax: Number(d.tax),
          repeatDays: Number(d.repeatDays ?? 1),
        };
        const result = await request<{ count: number }>(
          editing ? "/flights/" + editing.id : "/flights",
          { token, body, method: editing ? "PUT" : undefined },
        );
        open(undefined);
        done(
          editing ? "Reys yeniləndi." : result.count + " reys yaradıldı.",
          bakuDay(departure),
        );
      }}
    >
      <label>
        Reys nömrəsi
        <input
          required
          name="code"
          maxLength={16}
          defaultValue={editing?.code}
          placeholder="J2 075"
        />
      </label>
      <label>
        Aviaşirkət
        <input
          required
          name="airline"
          maxLength={100}
          defaultValue={editing?.airline}
        />
      </label>
      <label>
        Təyyarə modeli
        <input
          required
          name="aircraft"
          maxLength={100}
          defaultValue={editing?.aircraft}
        />
      </label>
      <label>
        Terminal
        <input required name="terminal" defaultValue={editing?.terminal} />
      </label>
      <label>
        Qapı
        <input
          required
          name="gate"
          maxLength={16}
          defaultValue={editing?.gate}
        />
      </label>
      <label className="check">
        <input
          type="checkbox"
          name="direct"
          defaultChecked={editing?.direct ?? true}
        />
        Birbaşa uçuş
      </label>
      <p>
        Uçuş və eniş saatlarını cihazın vaxt qurşağında daxil edin ·{" "}
        {Intl.DateTimeFormat().resolvedOptions().timeZone}
      </p>
      {(["from", "to"] as const).map((key, i) => (
        <label key={key}>
          {i ? "Haraya" : "Haradan"}
          <select name={key} required defaultValue={editing?.[key] ?? ""}>
            <option value="">Hava limanı seçin</option>
            {list.map((a) => (
              <option key={a.code} value={a.code}>
                {a.city} · {a.code} — {a.name}
              </option>
            ))}
          </select>
        </label>
      ))}
      <label>
        Uçuş vaxtı
        <input
          name="departure"
          required
          type="datetime-local"
          defaultValue={
            editing ? localTime(editing.departure) : date + "T09:00"
          }
        />
      </label>
      <label>
        Eniş vaxtı
        <input
          name="arrival"
          required
          type="datetime-local"
          defaultValue={editing ? localTime(editing.arrival) : date + "T12:00"}
        />
      </label>
      {!editing && (
        <label>
          Ardıcıl gün sayı · 1–90
          <input
            type="number"
            name="repeatDays"
            min={1}
            max={90}
            required
            defaultValue={1}
          />
        </label>
      )}
      <p>
        {editing
          ? "Yenilənən qiymətlər mövcud biletlərə və təsdiqlənmiş bronlara təsir etmir."
          : "Hər gün üçün ayrıca reys yaradılır. Yalnız bir uçuş üçün gün sayını 1 saxlayın."}
      </p>
      <Price name="economy" label="Ekonom" base value={editing?.economy} />
      <Price name="business" label="Biznes" base value={editing?.business} />
      <Price name="tax" label="Vergi" value={editing?.tax ?? 24} />
    </Editor>
  );
}

export function Archive({ date, token, expire, done }: Props) {
  const [version, reload] = useState(0),
    [error, set] = useState("");
  const rows = useResource<Flight[]>(
    "/flights?archived=true&date=" + date,
    token,
    expire,
    version,
  );
  return (
    <section className="card manage">
      <h2>Arxiv · {date}</h2>
      {rows?.value?.length === 0 && <p>Bu tarixdə arxivlənmiş reys yoxdur.</p>}
      {(rows?.error || error) && <p role="alert">{rows?.error || error}</p>}
      {rows?.value?.map((f) => (
        <div className="manage-bar" key={f.id}>
          <b>
            {f.code} · {f.from} → {f.to} · {f.time}
          </b>
          <button
            className="btn"
            onClick={async () => {
              try {
                await request("/flights/" + f.id + "/restore", {
                  token,
                  body: {},
                });
                reload((v) => v + 1);
                done("Reys bərpa edildi.");
              } catch (e) {
                set(e instanceof Error ? e.message : "Bərpa alınmadı.");
              }
            }}
          >
            Bərpa et
          </button>
        </div>
      ))}
    </section>
  );
}
