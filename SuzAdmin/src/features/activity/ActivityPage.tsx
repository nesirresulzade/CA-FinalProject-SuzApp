import { useState } from "react";
import { Search } from "lucide-react";
import { Avatar, Heading } from "../../shared/ui/UI";
import { type Member, type Entry } from "../../api/team/team";
export function ActivityPage({
  logs,
  team,
}: {
  logs: Entry[];
  team: Member[];
}) {
  const [actor, setActor] = useState("");
  const [q, setQ] = useState("");
  const matches = logs.filter(
    (l) =>
      (!actor || actor === l.actor) &&
      (l.action + " " + l.detail + " " + l.actor)
        .toLocaleLowerCase("az")
        .includes(q.toLocaleLowerCase("az").trim()),
  );
  return (
    <>
      <Heading
        title="Fəaliyyət jurnalı"
        subtitle="Komanda üzvlərinin idarəetmə panelində etdiyi əməliyyatlar."
      />
      <div className="filters">
        <label className="search">
          <Search size={18} />
          <input
            type="search"
            aria-label="Jurnalda axtar"
            placeholder="Jurnalda axtar"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <select
          aria-label="Əməkdaş"
          value={actor}
          onChange={(e) => setActor(e.target.value)}
        >
          <option value="">Bütün əməkdaşlar</option>
          {team.map((m) => (
            <option key={m.id} value={m.email}>
              {m.name}
            </option>
          ))}
        </select>
      </div>
      <div className="card table-card">
        <header>
          <h2>Audit qeydləri</h2>
          <span className="muted">{matches.length} qeyd</span>
        </header>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Vaxt</th>
                <th>Əməkdaş</th>
                <th>Əməliyyat</th>
                <th>Ətraflı</th>
              </tr>
            </thead>
            <tbody>
              {matches.map((log, i) => (
                <tr key={i}>
                  <td>
                    {log.time}
                    <small>{log.date}</small>
                  </td>
                  <td>
                    <div className="person">
                      <Avatar name={log.actor} />
                      <b>{log.actor}</b>
                    </div>
                  </td>
                  <td>{log.action}</td>
                  <td className="details">{log.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!matches.length && <p className="empty">Uyğun qeyd tapılmadı.</p>}
      </div>
    </>
  );
}
