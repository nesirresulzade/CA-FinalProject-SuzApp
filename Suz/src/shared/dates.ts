export const validDate = (d: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(d) &&
  !isNaN(Date.parse(d)) &&
  new Date(d + "T12:00:00Z").toISOString().startsWith(d);
export function shift(d: string, days: number) {
  const date = new Date(d + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
