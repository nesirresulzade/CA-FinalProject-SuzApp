import { useState } from "react";
import type { Airport, CatalogProps } from "../../api/catalog/catalog";
import { request } from "../../api/core/client";
import { useResource } from "../../api/core/useResource";
import { Heading } from "../../shared/ui/UI";
import { Editor } from "../../shared/ui/Editor";

export function Airports({ token, expire }: CatalogProps) {
  const [edit, setEdit] = useState<Airport | null>(),
    [q, search] = useState(""),
    [version, reload] = useState(0),
    [note, setNote] = useState("");
  const result = useResource<Airport[]>("/airports", token, expire, version);
  const data = result?.value;
  const rows = data?.filter(
    (a) =>
      (a.code + " " + a.city + " " + a.name)
        .toLocaleLowerCase("az")
        .includes(q.trim().toLocaleLowerCase("az")) ||
      a.code.includes(q.trim().toUpperCase()),
  );
  async function save(body: object) {
    await request("/airports", { token, body });
    setEdit(undefined);
    setNote("Hava limanı yeniləndi.");
    reload((v) => v + 1);
    search("");
  }
  const zones =
    typeof Intl.supportedValuesOf === "function"
      ? Intl.supportedValuesOf("timeZone")
      : [...new Set(data?.map((a) => a.timeZoneId))];
  return (
    <>
      <Heading
        title="Hava limanları"
        subtitle="Marşrut seçimləri və yerli uçuş vaxtları"
      />
      {edit !== undefined ? (
        <Editor
          title={edit ? edit.code + " · " + edit.city : "Yeni hava limanı"}
          close={() => setEdit(undefined)}
          remove={
            edit?.active ? () => save({ ...edit, active: false }) : undefined
          }
          removeLabel="Siyahıdan sil"
          warning="Hava limanı satış siyahısından çıxacaq. Sonra onu arxivdən bərpa edə bilərsiniz."
          save={(d) =>
            save({
              ...Object.fromEntries(d),
              version: edit?.version,
              active: true,
            })
          }
          submit={edit && !edit.active ? "Bərpa et" : "Yadda saxla"}
        >
          <label>
            IATA kodu
            <input
              required
              readOnly={!!edit}
              name="code"
              maxLength={3}
              pattern="[a-zA-Z]{3}"
              placeholder="GYD"
              defaultValue={edit?.code}
            />
          </label>
          <label>
            Şəhər
            <input
              name="city"
              required
              maxLength={100}
              defaultValue={edit?.city}
            />
          </label>
          <label className="wide">
            Hava limanının adı
            <input
              name="name"
              required
              maxLength={200}
              defaultValue={edit?.name}
            />
          </label>
          <label className="wide">
            Yerli vaxt qurşağı
            <input
              name="timeZoneId"
              required
              list="zones"
              defaultValue={edit?.timeZoneId ?? "Asia/Baku"}
            />
            <datalist id="zones">
              {zones.map((z) => (
                <option key={z} value={z} />
              ))}
            </datalist>
          </label>
          <p>
            Vaxt qurşağını şəhərin yerləşdiyi bölgəyə görə seçin. Mövcud IATA
            kodu bilet tarixçəsi üçün sabit qalır.
          </p>
        </Editor>
      ) : (
        <>
          {note && (
            <div className="manage-success" role="status">
              {note}
            </div>
          )}
          <div className="manage-bar">
            <input
              type="search"
              placeholder="Şəhər, hava limanı və ya kod"
              aria-label="Hava limanı axtar"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            <button className="btn primary" onClick={() => setEdit(null)}>
              + Hava limanı
            </button>
          </div>
          {!rows ? (
            <p>{result?.error ?? "Yüklənir…"}</p>
          ) : (
            <section className="card table-card">
              <header>
                <h2>Hava limanları · {rows.length}</h2>
              </header>
              <div className="scroll">
                <table>
                  <thead>
                    <tr>
                      {["Kod", "Şəhər", "Ad", "Vaxt qurşağı", "Status", ""].map(
                        (h) => (
                          <th key={h}>{h}</th>
                        ),
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((a) => (
                      <tr key={a.code}>
                        <td>
                          <b>{a.code}</b>
                        </td>
                        <td>{a.city}</td>
                        <td>{a.name}</td>
                        <td>{a.timeZoneId}</td>
                        <td>{a.active ? "Aktiv" : "Arxiv"}</td>
                        <td>
                          <button className="btn" onClick={() => setEdit(a)}>
                            {a.active ? "Redaktə et" : "Bərpa et"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
}
