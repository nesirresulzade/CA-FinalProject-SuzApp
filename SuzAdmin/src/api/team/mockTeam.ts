import { initial } from "../activity/mockActivity";
export const permissions = {
  Administrator: "Komanda və giriş icazələri",
  "Əməliyyat meneceri": "Uçuşlar və kabin planı",
  Analitik: "Gəlir və tələbat hesabatları",
  "Dəstək operatoru": "Sərnişin müraciətləri",
};
export type Role = keyof typeof permissions;
export type Member = {
  id: string;
  name: string;
  role: Role;
  last: string;
  active: boolean;
};
export const members: Member[] = [
  {
    id: "nermin",
    name: "Nərmin Abbasova",
    role: "Administrator",
    last: "10:42",
    active: true,
  },
  {
    id: "eli",
    name: "Əli Məmmədov",
    role: "Əməliyyat meneceri",
    last: "10:31",
    active: true,
  },
  {
    id: "leyla",
    name: "Leyla Ağayeva",
    role: "Analitik",
    last: "09:56",
    active: true,
  },
  {
    id: "rauf",
    name: "Rauf Həsənli",
    role: "Dəstək operatoru",
    last: "09:47",
    active: true,
  },
];
export type Entry = {
  time: string;
  actor: string;
  action: string;
  detail: string;
  date?: string;
};
export const initialData = { team: members, logs: initial };
export function readData(): typeof initialData {
  try {
    const saved = JSON.parse(
      localStorage.getItem("suz.admin.data.v1") || "null",
    );
    if (saved?.team?.length === 4 && Array.isArray(saved.logs)) return saved;
  } catch {
    /* New or unavailable local store. */
  }
  return initialData;
}
export type Activity = (
  action: string,
  detail: string,
  member?: Member,
) => void;
