import { useState, useEffect } from "react";
import { Search, RefreshCw } from "lucide-react";
import { Avatar, Heading, Status } from "../components/UI";

export const api =
  (import.meta.env.VITE_API_URL || "http://localhost:5001").replace(/\/$/, "") +
  "/api/v1/admin";
type Passenger = {
  id: string;
  displayName: string;
  email: string;
  lastLoginUtc: string | null;
  isActive: boolean;
};
type List = { total: number; items: Passenger[] };

export function Passengers({
  token,
  expire,
}: {
  token: string;
  expire: () => void;
}) {
  const [q, search] = useState(""),
    [page, change] = useState(1),
    [revision, refresh] = useState(0);
  const [data, set] = useState<List | null>(null),
    [error, fail] = useState(false);
  useEffect(() => {
    const c = new AbortController();
    set(null);
    fail(false);
    const t = setTimeout(async () => {
      try {
        const r = await fetch(
          api +
            "/passengers?" +
            new URLSearchParams({ page: String(page), q: q.trim() }),
          { signal: c.signal, headers: { Authorization: "Bearer " + token } },
        );
        if (r.status === 401 || r.status === 403) {
          expire();
          return;
        }
        if (!r.ok) throw Error();
        const list: List = await r.json();
        if (!c.signal.aborted) set(list);
      } catch {
        if (!c.signal.aborted) fail(true);
      }
    }, 250);
    return () => {
      clearTimeout(t);
      c.abort();
    };
  }, [q, page, revision, token, expire]);
  return (
    <>
      <Heading
        title="Sərnişinlər"
        subtitle="Mobil tətbiqdə qeydiyyatdan keçən hesablar və son girişlər."
      >
        <span className="muted">Bakı vaxtı · UTC+4</span>
      </Heading>
      <div className="filters">
        <label className="search">
          <Search size={18} />
          <input
            aria-label="Sərnişin axtar"
            maxLength={150}
            placeholder="Ad və ya e-poçt"
            value={q}
            onChange={(e) => {
              search(e.target.value);
              change(1);
            }}
          />
        </label>
        <button className="btn" onClick={() => refresh((n) => n + 1)}>
          <RefreshCw size={16} />
          Yenilə
        </button>
      </div>
      <div className="card table-card">
        <header>
          <h2>Mobil hesablar</h2>
          <span className="muted" aria-live="polite">
            {data ? data.total + " sərnişin" : ""}
          </span>
        </header>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Sərnişin</th>
                <th>E-poçt</th>
                <th>Status</th>
                <th>Son giriş</th>
              </tr>
            </thead>
            <tbody>
              {data?.items.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="person">
                      <Avatar name={u.displayName} />
                      <b>{u.displayName}</b>
                    </div>
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <Status value={u.isActive ? "Aktiv" : "Deaktiv"} />
                  </td>
                  <td>
                    {u.lastLoginUtc
                      ? new Date(
                          /Z$|[+-]\d\d:\d\d$/.test(u.lastLoginUtc)
                            ? u.lastLoginUtc
                            : u.lastLoginUtc + "Z",
                        ).toLocaleString("en-GB", {
                          timeZone: "Asia/Baku",
                          dateStyle: "short",
                          timeStyle: "short",
                        })
                      : "Hələ daxil olmayıb"}
                  </td>
                </tr>
              ))}
              {!data?.items.length && (
                <tr>
                  <td colSpan={4} role="status">
                    {error
                      ? "Hesablar yüklənmədi. Yenidən cəhd edin."
                      : data
                        ? "Sərnişin tapılmadı."
                        : "Yüklənir…"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {(page > 1 || (data?.total ?? 0) > 20) && (
        <div className="actions">
          <button
            className="btn"
            disabled={page === 1}
            onClick={() => change(page - 1)}
          >
            Əvvəlki
          </button>
          <span>{page}</span>
          <button
            className="btn"
            disabled={page * 20 >= (data?.total ?? 0)}
            onClick={() => change(page + 1)}
          >
            Növbəti
          </button>
        </div>
      )}
    </>
  );
}
