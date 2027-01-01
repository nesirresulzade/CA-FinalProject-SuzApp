import { useState } from "react";
import { useResource } from "../../api/core/useResource";
import { request } from "../../api/core/client";
import { today, flightsPath, type Flight } from "../../api/flights/flights";
import { seatsPath, type Reservation } from "../../api/tickets/tickets";
import { reportPath, type RevenueData } from "../../api/revenue/revenue";
import { overviewPath, type Sales } from "../../api/overview/overview";
import type { Activity, Entry, Member } from "../../api/team/team";
import { auditPath } from "../../api/activity/activity";

export function useOperations(
  token: string,
  expire: () => void,
  page: string,
  id: string,
) {
  const [date, setDate] = useState(today),
    [v, set] = useState(0);
  const reload = () => set((n) => n + 1);
  const me = useResource<{ id: string; role: string; displayName: string }>(
    "/me",
    token,
    expire,
  );
  const role = me?.value?.role;
  const allowed =
    role === "Admin"
      ? ["overview", "flights", "revenue", "passengers", "team", "activity"]
      : role === "Analyst"
        ? ["revenue"]
        : role === "Support"
          ? ["overview", "flights", "passengers"]
          : role === "Operations"
            ? ["overview", "flights"]
            : [];
  const section =
    page === "member"
      ? "team"
      : ["ticket", "flight"].includes(page)
        ? "flights"
        : page;
  const active = allowed.includes(section) ? section : allowed[0];
  const isFlight = active === "flights" || active === "overview";
  const list = useResource<Flight[]>(
    isFlight
      ? active === "flights" && id
        ? "/flights?flightId=" + encodeURIComponent(id)
        : flightsPath(active === "overview" ? today() : date)
      : "",
    token,
    expire,
    v,
  );
  const plan = useResource<{ seats: { code: string }[] }>(
    isFlight ? "/layouts/SUZ-144" : "",
    token,
    expire,
  );
  const manifest = useResource<Reservation[]>(
    active === "flights" && id ? seatsPath(id) : "",
    token,
    expire,
  );
  const report = useResource<RevenueData>(
    active === "revenue" ? reportPath : "",
    token,
    expire,
  );
  const chart = useResource<Sales>(
    active === "overview" ? overviewPath : "",
    token,
    expire,
  );
  const staff = useResource<Member[]>(
    active === "team" || active === "activity" ? "/members" : "",
    token,
    expire,
    v,
  );
  const logs = useResource<Entry[]>(
    active === "activity" ? auditPath : "",
    token,
    expire,
  );
  const record: Activity = async (_, __, member) => {
    try {
      await request("/members", { token, body: member });
      reload();
      return true;
    } catch {
      window.alert("Dəyişiklik saxlanmadı. Öz hesabınızı dəyişə bilməzsiniz.");
      return false;
    }
  };
  return {
    error: [me, list, plan, manifest, report, chart, staff, logs].find(
      (r) => r?.error,
    )?.error,
    me: me?.value,
    active,
    allowed,
    flights: list?.value,
    series: chart?.value,
    report: report?.value,
    team: staff?.value,
    logs: logs?.value,
    seats: plan?.value?.seats.map((s) => s.code),
    manifest: manifest?.value,
    date,
    setDate,
    reload,
    record,
  };
}
