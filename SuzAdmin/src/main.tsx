import { StrictMode, useEffect, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  Plane,
  ChartColumn,
  Users,
  ScrollText,
  LogOut,
  CalendarDays,
  Menu,
  X,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import "@fontsource-variable/inter";
import "./styles.css";
import "./responsive.css";
import { Avatar, Dialog } from "./components/UI";
import { Overview, Flights, Revenue } from "./pages/Overview";
import { FlightPage, TicketPage } from "./pages/Flight";
import { Team, MemberPage, ActivityPage } from "./pages/Team";
import { day, flights, reservations } from "./data/flights";
import { readData, type Activity } from "./data/team";
const menu = [
  ["overview", "İcmal", LayoutDashboard],
  ["flights", "Uçuşlar", Plane],
  ["revenue", "Gəlir və tələbat", ChartColumn],
  ["team", "Əməkdaşlar", Users],
  ["activity", "Fəaliyyət jurnalı", ScrollText],
] as const;
function Brand() {
  return (
    <div className="brand">
      <img src="/wing.svg" alt="" />
      süz
    </div>
  );
}
const demoEmail = "nermin@suz.example",
  demoPass = "SuzDemo26";
function Login({ enter }: { enter: () => void }) {
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (data.get("email") === demoEmail && data.get("password") === demoPass)
      enter();
    else setError("Demo hesabın e-poçtunu və şifrəsini yoxlayın.");
  }
  return (
    <div className="login">
      <aside>
        <Brand />
        <div className="scene">
          <img src="/route.svg" alt="" />
          <div>
            <label>Süz / Əməliyyatlar</label>
            <strong>GYD → IST</strong>
            <label>Bakı — İstanbul</label>
          </div>
        </div>
        <span>Süz · İdarəetmə paneli</span>
      </aside>
      <main>
        <form onSubmit={submit}>
          <img src="/brand.svg" alt="Süz" />
          <h1>Admin girişi</h1>
          <p>İdarəetmə panelinə daxil olun.</p>
          <label>
            E-poçt
            <input
              type="email"
              name="email"
              autoComplete="off"
              required
              defaultValue={demoEmail}
            />
          </label>
          <label>
            Şifrə
            <span className="password">
              <input
                name="password"
                type={visible ? "text" : "password"}
                autoComplete="off"
                required
                defaultValue={demoPass}
              />
              <button
                type="button"
                className="icon-button"
                aria-label={visible ? "Şifrəni gizlət" : "Şifrəni göstər"}
                onClick={() => setVisible(!visible)}
              >
                {visible ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </span>
          </label>
          {error && <div role="alert">{error}</div>}
          <button className="btn primary">
            Daxil ol <ArrowRight size={18} />
          </button>
          <button type="button" className="btn" onClick={enter}>
            Demo hesabla daxil ol
          </button>
          <small>Demo rejimi · Real hesab məlumatları daxil etməyin.</small>
        </form>
      </main>
    </div>
  );
}
function App() {
  const [data, setData] = useState(readData);
  const [logged, setLogged] = useState(
    () => sessionStorage.getItem("suz.admin.demo") === "active",
  );
  const [hash, setHash] = useState(location.hash);
  const [open, setOpen] = useState(false);
  const [logout, setLogout] = useState(false);
  const [page, id, seat] = hash.slice(1).split("/");
  const user = data.team[0];
  const section = ["flight", "ticket"].includes(page)
    ? "flights"
    : page === "member"
      ? "team"
      : page;
  const active = menu.find(([key]) => key === section) ?? menu[0];
  useEffect(() => {
    const change = () => {
      setHash(location.hash);
      setOpen(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.title = "Süz Admin · " + (logged ? active[1] : "Giriş");
  }, [logged, active]);
  useEffect(() => {
    localStorage.setItem("suz.admin.data.v1", JSON.stringify(data));
  }, [data]);
  const record: Activity = (action, detail, member) => {
    const now = new Date();
    const entry = {
      actor: user.name,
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
  function session(value: boolean) {
    record(
      value ? "Panelə giriş" : "Paneldən çıxış",
      value ? "İdarəetmə sessiyası açıldı" : "Sessiya bağlandı",
    );
    if (value) sessionStorage.setItem("suz.admin.demo", "active");
    else sessionStorage.removeItem("suz.admin.demo");
    setOpen(false);
    setLogout(false);
    setLogged(value);
    location.hash = value ? "overview" : "login";
  }
  if (!logged) return <Login enter={() => session(true)} />;
  const flight = flights.find((f) => f.id === id);
  const member = data.team.find((m) => m.id === id);
  const ticket = flight && seat ? reservations(flight).get(seat) : null;
  function screen() {
    switch (page) {
      case "flights":
        return <Flights />;
      case "flight":
        return flight ? (
          <FlightPage flight={flight} seat={seat} />
        ) : (
          <Flights />
        );
      case "ticket":
        return ticket ? <TicketPage booking={ticket} /> : <Flights />;
      case "revenue":
        return <Revenue />;
      case "team":
        return <Team team={data.team} />;
      case "member":
        return member ? (
          <MemberPage member={member} record={record} />
        ) : (
          <Team team={data.team} />
        );
      case "activity":
        return <ActivityPage logs={data.logs} team={data.team} />;
      default:
        return <Overview />;
    }
  }
  return (
    <div className="shell">
      {open && (
        <button
          className="scrim"
          aria-label="Menyunu bağla"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={"sidebar" + (open ? " open" : "")}>
        <header>
          <Brand />
          <button
            className="icon-button mobile"
            aria-label="Bağla"
            onClick={() => setOpen(false)}
          >
            <X />
          </button>
        </header>
        <label>İdarəetmə paneli</label>
        <nav>
          {menu.map(([key, text, Icon]) => (
            <a
              key={key}
              aria-current={key === active[0] ? "page" : undefined}
              href={"#" + key}
              onClick={() => {
                setOpen(false);
                if (key === "revenue" && page !== key)
                  record("Hesabata baxış", "Gəlir və tələbat · Günlük hesabat");
              }}
            >
              <Icon size={19} />
              {text}
            </a>
          ))}
        </nav>
        <div className="account">
          <div className="person">
            <Avatar name={user.name} />
            <div>
              <b>{user.name}</b>
              <small>{user.role}</small>
            </div>
          </div>
          <button onClick={() => setLogout(true)}>
            <LogOut size={18} />
            Hesabdan çıx
          </button>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div>
            <button
              className="mobile icon-button"
              aria-label="Menyu"
              onClick={() => setOpen(true)}
            >
              <Menu />
            </button>
            <span>Süz Admin</span>
            <i>/</i>
            <b>{active[1]}</b>
          </div>
          <div>
            <CalendarDays size={16} />
            {day}
          </div>
        </header>
        <div className="content" key={hash}>
          {screen()}
        </div>
      </main>
      {logout && (
        <Dialog title="Çıxışın təsdiqi" close={() => setLogout(false)}>
          <p>İdarəetmə panelindən çıxmaq istəyirsiniz?</p>
          <div className="actions">
            <button className="btn" onClick={() => setLogout(false)}>
              Ləğv et
            </button>
            <button className="btn primary" onClick={() => session(false)}>
              Çıxış et
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
