import { useState } from "react";
import { Check } from "lucide-react";
import { Avatar, Heading } from "../../shared/ui/UI";
import {
  permissions,
  type Role,
  type Activity,
  type Member,
} from "../../api/team/team";
const roles = Object.keys(permissions) as Role[];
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
  async function save() {
    const changes = [
      role !== member.role ? member.role + " → " + role : "",
      active !== member.active
        ? active
          ? "Giriş açıldı"
          : "Giriş dayandırıldı"
        : "",
    ].filter(Boolean);
    const ok = await record(
      role !== member.role ? "Rol təyin edildi" : "Giriş statusu dəyişdi",
      member.name + " · " + changes.join(" · "),
      { ...member, role, active },
    );
    if (ok) location.hash = "team";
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
              <small>{member.email}</small>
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
