export const permissions = {
  Administrator: "Komanda və giriş icazələri",
  "Əməliyyat meneceri": "Uçuşlar və kabin planı",
  Analitik: "Gəlir və tələbat hesabatları",
  "Dəstək operatoru": "Sərnişin müraciətləri",
};
export type Role = keyof typeof permissions;
export type Member = {
  id: string;
  email: string;
  name: string;
  role: Role;
  last: string;
  active: boolean;
};
export type Entry = {
  time: string;
  actor: string;
  action: string;
  detail: string;
  date?: string;
};
export type Activity = (
  action: string,
  detail: string,
  member?: Member,
) => Promise<boolean>;
