import { useState, useEffect } from "react";
import { readData, type Activity } from "../../api/team/mockTeam";
export function useTeam(actor: string) {
  const [data, setData] = useState(readData);
  useEffect(() => {
    localStorage.setItem("suz.admin.data.v1", JSON.stringify(data));
  }, [data]);
  const record: Activity = (action, detail, member) => {
    const now = new Date();
    const entry = {
      actor: actor || "Admin",
      action,
      detail,
      time: now.toTimeString().slice(0, 5),
      date: [now.getDate(), now.getMonth() + 1, now.getFullYear()]
        .map((n) => String(n).padStart(2, "0"))
        .join("."),
    };
    setData((prev) => ({
      team: prev.team.map((m) => (m.id === member?.id ? member : m)),
      logs: [entry, ...prev.logs].slice(0, 300),
    }));
  };
  return { data, record };
}
