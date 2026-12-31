import { usePassengers } from "./usePassengers";

import { Search, RefreshCw } from "lucide-react";
import { Avatar, Heading, Status } from "../../shared/ui/UI";

export function Passengers({
  token,
  expire,
}: {
  token: string;
  expire: () => void;
}) {
  const { q, search, page, change, refresh, data, error } = usePassengers(
    token,
    expire,
  );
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
