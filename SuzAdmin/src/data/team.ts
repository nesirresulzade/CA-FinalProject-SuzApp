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
const initial: Entry[] = [
  {
    time: "10:42",
    actor: "Nərmin Abbasova",
    action: "Panelə giriş",
    detail: "İdarəetmə sessiyası açıldı",
  },
  {
    time: "10:35",
    actor: "Əli Məmmədov",
    action: "Reys yeniləndi",
    detail: "J2 075 · Qapı A2 → A4",
  },
  {
    time: "10:31",
    actor: "Əli Məmmədov",
    action: "Panelə giriş",
    detail: "İdarəetmə sessiyası açıldı",
  },
  {
    time: "10:08",
    actor: "Leyla Ağayeva",
    action: "Hesabata baxış",
    detail: "Gəlir və tələbat · Günlük hesabat",
  },
  {
    time: "09:47",
    actor: "Rauf Həsənli",
    action: "Bilet yoxlanıldı",
    detail: "SZ-8306 · Oturacaq 12A",
  },
  {
    time: "09:15",
    actor: "Nərmin Abbasova",
    action: "Rol təyin edildi",
    detail: "Leyla Ağayeva → Analitik",
  },
];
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
