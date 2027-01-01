import { ChevronRight } from "lucide-react";
import { Avatar, Heading, Status } from "../../shared/ui/UI";
import { permissions, type Role, type Member } from "../../api/team/team";
const roles = Object.keys(permissions) as Role[];
export function Team({ team, self }: { team: Member[]; self?: string }) {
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
                        <small>{m.email}</small>
                      </div>
                    </div>
                  </td>
                  <td>{m.role}</td>
                  <td>
                    <Status value={m.active ? "Aktiv" : "Deaktiv"} />
                  </td>
                  <td>{m.last}</td>
                  <td>
                    {self === m.id ? (
                      <small>Sizin hesabınız</small>
                    ) : (
                      <a className="next" href={"#member/" + m.id}>
                        İdarə et <ChevronRight size={16} />
                      </a>
                    )}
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
