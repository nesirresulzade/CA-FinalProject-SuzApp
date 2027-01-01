import { useState } from "react";
import { permissions, type Member } from "../../api/team/team";
import { request } from "../../api/core/client";
import { Editor } from "../../shared/ui/Editor";
export function MemberPage({
  member,
  token,
  done,
}: {
  member?: Member;
  token: string;
  done: (note: string) => void;
}) {
  const [create, open] = useState(false);
  const [snapshot] = useState(member);
  const close = () => {
    open(false);
    location.hash = "team";
  };
  const trigger = !snapshot && (
    <button className="btn primary" onClick={() => open(true)}>
      + Yeni əməkdaş
    </button>
  );
  if (!snapshot && !create) return trigger;
  return (
    <>
      {trigger}
      <Editor
        title={snapshot?.name ?? "Yeni əməkdaş"}
        close={close}
        warning={
          "“" +
          snapshot?.name +
          "” hesabı birdəfəlik silinəcək. Girişi müvəqqəti dayandırmaq üçün aktivlik işarəsini götürün."
        }
        remove={
          snapshot
            ? async () => {
                await request(
                  "/members/" +
                    snapshot.id +
                    "?version=" +
                    encodeURIComponent(snapshot.version),
                  { token, method: "DELETE" },
                );
                close();
                done("Əməkdaş silindi.");
              }
            : undefined
        }
        save={async (data) => {
          await request("/members", {
            token,
            body: {
              ...Object.fromEntries(data),
              active: data.has("active"),
              id: snapshot?.id,
              version: snapshot?.version,
            },
          });
          close();
          done(
            snapshot
              ? "Hesab yeniləndi. Əməkdaş yenidən daxil olmalıdır."
              : "Əməkdaş yaradıldı.",
          );
        }}
      >
        <label>
          Ad və soyad
          <input
            autoComplete="off"
            name="name"
            required
            maxLength={150}
            defaultValue={snapshot?.name}
          />
        </label>
        <label>
          E-poçt
          <input
            type="email"
            name="email"
            autoComplete="off"
            required
            maxLength={256}
            defaultValue={snapshot?.email}
          />
        </label>
        <label>
          Rol
          <select
            name="role"
            defaultValue={snapshot?.role ?? "Dəstək operatoru"}
          >
            {Object.keys(permissions).map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <label>
          {snapshot ? "Yeni şifrə · istəyə bağlı" : "İlkin şifrə"}
          <input
            name="password"
            autoComplete="new-password"
            type="password"
            required={!snapshot}
            minLength={8}
            maxLength={256}
          />
        </label>
        <label className="check">
          <input
            type="checkbox"
            name="active"
            defaultChecked={snapshot?.active ?? true}
          />
          Giriş aktivdir
        </label>
        <p>
          Şifrə ən azı 8 simvol, böyük və kiçik hərf, rəqəm və xüsusi işarədən
          ibarət olmalıdır.{" "}
          {snapshot ? "Hazırkı şifrəni saxlamaq üçün xananı boş qoyun." : ""}
        </p>
      </Editor>
    </>
  );
}
