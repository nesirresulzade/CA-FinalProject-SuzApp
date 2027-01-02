import { useState } from "react";
import { useResource } from "../../api/core/useResource";

import { today, flightsPath, type Flight } from "../../api/flights/flights";
import { seatsPath, type CabinSnapshot } from "../../api/tickets/tickets";
import { reportPath, type RevenueData } from "../../api/revenue/revenue";
import { overviewPath, type Sales } from "../../api/overview/overview";
import type { Entry, Member } from "../../api/team/team";
import { auditPath } from "../../api/activity/activity";

export function useOperations(
  token: string,
  expire: () => void,
  page: string,
  id: string,
) {
  const [date, setDate] = useState(today),
    [v, set] = useState(0);
  const [retryVersion, retry] = useState(0);
  const reload = () => set((n) => n + 1);
  const me = useResource<{ id: string; role: string; displayName: string }>(
    "/me",
    token,
    expire,
    retryVersion,
    0,
  );
  const role = me?.value?.role;
  const allowed =
    role === "Admin"
      ? [
          "overview",
          "flights",
          "revenue",
          "passengers",
          "airports",
          "fares",
          "team",
          "activity",
        ]
      : role === "Analyst"
        ? ["revenue"]
        : role === "Support"
          ? ["overview", "flights", "passengers"]
          : role === "Operations"
            ? ["overview", "flights", "airports"]
            : [];
  const section =
    page === "member"
      ? "team"
      : ["ticket", "flight"].includes(page)
        ? "flights"
        : page;
  const active = allowed.includes(section) ? section : allowed[0];
  const isFlight = active === "flights" || active === "overview";
  const detail = active === "flights" && !!id;
  const [revision, refresh] = useState(0);
  const list = useResource<Flight[]>(
    isFlight
      ? active === "flights" && id
        ? "/flights?flightId=" + encodeURIComponent(id)
        : flightsPath(active === "overview" ? today() : date)
      : "",
    token,
    expire,
    v,
    detail ? 0 : 20000,
  );
  const plan = useResource<{ seats: { code: string }[] }>(
    isFlight && !detail ? "/layouts/SUZ-144" : "",
    token,
    expire,
    retryVersion,
    0,
  );
  const manifest = useResource<CabinSnapshot>(
    detail ? seatsPath(id) : "",
    token,
    expire,
    revision,
    page === "flight" ? 15000 : 0,
    page === "flight",
  );
  const report = useResource<RevenueData>(
    active === "revenue" ? reportPath : "",
    token,
    expire,
    retryVersion,
  );
  const chart = useResource<Sales>(
    active === "overview" ? overviewPath : "",
    token,
    expire,
    retryVersion,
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
    retryVersion,
  );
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
    refreshing: manifest?.loading,
    retry: () => {
      retry((n) => n + 1);
      reload();
      refresh((n) => n + 1);
    },
    refreshSeats: () => refresh((n) => n + 1),
    date,
    setDate,
    reload,
  };
}
