import { useState } from "react";
import type { Fare, CatalogProps } from "../../api/catalog/catalog";
import { request } from "../../api/core/client";
import { useResource } from "../../api/core/useResource";
import { money } from "../../api/flights/flights";
import { Heading } from "../../shared/ui/UI";
import { Editor, Price } from "../../shared/ui/Editor";
const prices = {
  addOn: "Tarif əlavəsi",
  normalFee: "Standart oturacaq",
  extraFee: "Əlavə ayaq yeri",
  businessFee: "Biznes oturacağı",
};
export function Fares({ token, expire }: CatalogProps) {
  const [edit, setEdit] = useState<Fare | null>(),
    [version, reload] = useState(0),
    [note, setNote] = useState("");
  const result = useResource<{ fares: Fare[] }>(
    "/fares",
    token,
    expire,
    version,
  );
  const fields = Object.keys(prices) as (keyof typeof prices)[];
  function done() {
    reload((v) => v + 1);
    setEdit(undefined);
    setNote("Tarif siyahısı yeniləndi.");
  }
  return (
    <>
      <Heading
        title="Tariflər"
        subtitle="Baza qiymətini reysdə, əlavə xidmət haqlarını burada dəyişin."
      />
      {edit !== undefined ? (
        <Editor
          title={edit ? edit.code + " · Tarif şərtləri" : "Yeni tarif"}
          close={() => setEdit(undefined)}
          remove={
            edit && edit.code !== "Light"
              ? async () => {
                  await request(
                    "/fares/" +
                      encodeURIComponent(edit.code) +
                      "?version=" +
                      edit.version,
                    { token, method: "DELETE" },
                  );
                  done();
                }
              : undefined
          }
          warning="Tarif yeni satışlardan çıxarılacaq. Əvvəlki bron və biletlərin şərtləri saxlanacaq."
          save={async (d) => {
            const amounts = Object.fromEntries(
              fields.map((k) => [k, Number(d.get(k))]),
            );
            await request("/fares", {
              token,
              body: {
                ...Object.fromEntries(d),
                ...amounts,
                version: edit?.version ?? 0,
                refundable: d.has("refundable"),
              },
            });
            done();
          }}
        >
          <label>
            Tarif adı
            <input
              required
              name="code"
              readOnly={!!edit}
              maxLength={32}
              defaultValue={edit?.code}
            />
          </label>
          <label className="wide">
            Mobil tətbiqdə görünən şərtlər
            <input
              required
              name="description"
              maxLength={180}
              defaultValue={edit?.description}
              placeholder="Baqaj və oturacaq seçimi"
            />
          </label>
          {fields.map((k) => (
            <Price
              key={k}
              name={k}
              label={prices[k]}
              value={edit?.[k] ?? 0}
              locked={edit?.code === "Light" && k === "addOn"}
            />
          ))}
          <label className="check">
            <input
              type="checkbox"
              name="refundable"
              defaultChecked={edit?.refundable}
            />
            Minikdən əvvəl geri ödəniş
          </label>
          <p>
            Hər qiymət bir sərnişin və bir istiqamət üçündür. Ödənişsiz
            xidmətlər üçün 0 yazın.
          </p>
        </Editor>
      ) : (
        <>
          {note && (
            <div role="status" className="manage-success">
              {note}
            </div>
          )}
          <div className="manage-bar">
            <b>Satış paketləri</b>
            <button className="btn primary" onClick={() => setEdit(null)}>
              + Yeni tarif
            </button>
          </div>
          {!result?.value ? (
            <p>{result?.error ?? "Yüklənir…"}</p>
          ) : (
            <div className="manage-list">
              {result.value.fares.map((f) => (
                <article className="card" key={f.code}>
                  <h2>{f.code}</h2>
                  <p>{f.description}</p>
                  {fields.map((k) => (
                    <div className="line" key={k}>
                      {prices[k]}
                      <b>{money(f[k])}</b>
                    </div>
                  ))}
                  <p>{f.refundable ? "Geri qaytarılır" : "Geri qaytarılmır"}</p>
                  <button className="btn" onClick={() => setEdit(f)}>
                    Redaktə et
                  </button>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
