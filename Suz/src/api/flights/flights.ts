import { useEffect, useState } from "react";
import { request } from "../core/client";
export type Flight = {
  id: number;
  version: string;
  code: string;
  from: string;
  to: string;
  airline: string;
  aircraft: string;
  terminal: string;
  gate: string;
  date: string;
  departure: string;
  arrival: string;
  duration: number;
  direct: boolean;
  delayed: boolean;
  start: string;
  end: string;
  price: number;
  tax: number;
};
export const cabinCode = (klass: string) =>
  klass === "Biznes" ? "Business" : "Economy";
export function useSchedule(
  token: string,
  from: string,
  date: string,
  klass: string,
  count: number,
  direct: boolean,
  days: number,
  to?: string,
) {
  const path = date
    ? "/mobile/flights?from=" +
      from +
      "&date=" +
      date +
      "&cabin=" +
      cabinCode(klass) +
      "&adults=" +
      count +
      "&directOnly=" +
      direct +
      "&days=" +
      days +
      (to ? "&to=" + to : "")
    : "";
  const [result, set] = useState<{
    key: string;
    list: Flight[];
    failed?: boolean;
  }>();
  useEffect(() => {
    if (!path) return;
    let active = true;
    const refresh = () =>
      request<Flight[]>(path, undefined, token)
        .then((list) => {
          if (active) set({ key: path, list });
        })
        .catch(() => {
          if (active) set({ key: path, list: [], failed: true });
        });
    void refresh();
    const timer = setInterval(refresh, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [token, path]);
  return result?.key === path ? result : undefined;
}
export const minPrice = (list: Flight[]) =>
  list.length ? Math.min(...list.map((f) => f.price)) : undefined;
