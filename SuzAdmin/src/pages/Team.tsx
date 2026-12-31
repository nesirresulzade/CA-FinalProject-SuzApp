import { useState } from "react";
import { Search, Check, ChevronRight } from "lucide-react";
import { Avatar, Heading, Status } from "../components/UI";
import {
  permissions,
  type Role,
  type Activity,
  type Member,
  type Entry,
} from "../data/team";
const roles = Object.keys(permissions) as Role[];
export function Team({ team }: { team: Member[] }) {
  return (
    <>
      <Heading
        title="Əməkdaşlar"
        subtitle="Komanda üzvlərinin rollarını, giriş statusunu və son fəaliyyətini idarə edin."
      />
      <div className="card table-card">
        <header>
          <h2>Əməkdaş cədvəli</h2>
          <span className="muted">{team.length} əməkdaş</span>
        </header>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Əməkdaş</th>
                <th>Rol</th>
                <th>Status</th>
                <th>Son giriş</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {team.map((m) => (
                <tr key={m.id}>
                  <td>
                    <div className="person">
                      <Avatar name={m.name} />
                      <div>
                        <b>{m.name}</b>
                        <small>{m.id}@suz.example</small>
                      </div>
                    </div>
                  </td>
                  <td>{m.role}</td>
                  <td>
                    <Status value={m.active ? "Aktiv" : "Deaktiv"} />
                  </td>
                  <td>{m.last}</td>
                  <td>
                    <a className="next" href={"#member/" + m.id}>
                      İdarə et <ChevronRight size={16} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <section className="card">
        <h2>Rol səlahiyyətləri</h2>
        <div className="permissions">
          {roles.map((role) => (
            <div key={role}>
              <b>{role}</b>
              <p>{permissions[role]}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
export function MemberPage({
  member,
  record,
}: {
  member: Member;
  record: Activity;
}) {
  const [role, setRole] = useState(member.role);
  const [active, setActive] = useState(member.active);
  const changed = role !== member.role || active !== member.active;
  function save() {
    const changes = [
      role !== member.role ? member.role + " → " + role : "",
      active !== member.active
        ? active
          ? "Giriş açıldı"
          : "Giriş dayandırıldı"
        : "",
    ].filter(Boolean);
    record(
      role !== member.role ? "Rol təyin edildi" : "Giriş statusu dəyişdi",
      member.name + " · " + changes.join(" · "),
      { ...member, role, active },
    );
    location.hash = "team";
  }
  return (
    <>
      <Heading
        title={member.name}
        subtitle="Əməkdaşın giriş statusu və rolu"
        back="#team"
      />
      <div className="split">
        <section className="card">
          <h2>Rol seçin</h2>
          <div className="role-list">
            {roles.map((r) => (
              <button
                key={r}
                aria-pressed={role === r}
                onClick={() => setRole(r)}
              >
                <div>
                  <b>{r}</b>
                  <p>{permissions[r]}</p>
                </div>
                {role === r && <Check size={20} />}
              </button>
            ))}
          </div>
        </section>
        <section className="card profile">
          <div className="person">
            <Avatar name={member.name} />
            <div>
              <h2>{member.name}</h2>
              <small>{member.id}@suz.example</small>
            </div>
          </div>
          <div className="line">
            Hazırkı rol<b>{member.role}</b>
          </div>
          <div className="line">
            Son giriş<b>{member.last}</b>
          </div>
          <div className="line">
            Giriş aktivdir
            <button
              className="switch"
              aria-label="Giriş aktivdir"
              role="switch"
              aria-checked={active}
              onClick={() => setActive(!active)}
            />
          </div>
          <div className="actions">
            <a href="#team" className="btn">
              Ləğv et
            </a>
            <button className="btn primary" disabled={!changed} onClick={save}>
              Yadda saxla
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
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
            <option key={m.id}>{m.name}</option>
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
                    <small>{log.date || "05.12.2026"}</small>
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
