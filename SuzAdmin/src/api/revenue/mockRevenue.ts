import { flights, cities } from "../flights/mockFlights";
export function revenueReport() {
  const avg = 180;
  const rows = Object.entries(cities)
    .map(([code, name]) => ({
      name,
      count: flights
        .filter((f) => f.to === code)
        .reduce((n, f) => n + f.sold, 0),
    }))
    .sort((a, b) => b.count - a.count);
  return { avg, rows };
}
