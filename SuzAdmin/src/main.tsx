import { Passengers, api } from "./pages/Passengers";
import {
  StrictMode,
  useCallback,
  useEffect,
  useState,
  useRef,
  type FormEvent,
} from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  Plane,
  ChartColumn,
  Users,
  Contact,
  ScrollText,
  LogOut,
  PlaneTakeoff,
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
import { flights, reservations } from "./data/flights";
import { readData, type Activity } from "./data/team";
const menu = [
  ["overview", "İcmal", LayoutDashboard],
  ["flights", "Uçuşlar", Plane],
  ["revenue", "Gəlir və tələbat", ChartColumn],
  ["passengers", "Sərnişinlər", Contact],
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
function Login({ enter }: { enter: (token: string, email: string) => void }) {
  const [busy, wait] = useState(false);
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget),
      email = String(data.get("email")).trim();
    wait(true);
    setError("");
    try {
      const r = await fetch(api + "/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: data.get("password") }),
      });
      if (!r.ok) {
        setError(
          r.status === 429
            ? "Bir dəqiqə sonra yenidən cəhd edin."
            : "Admin hesabını və şifrəni yoxlayın.",
        );
        return;
      }
      const { accessToken } = await r.json();
      enter(accessToken, email);
    } catch {
      setError("Serverlə əlaqə qurulmadı.");
    } finally {
      wait(false);
    }
  }
  return (
    <div className="login">
      <aside>
        <Brand />
        <div className="scene">
          <div className="airports">
            <div>
              <strong>GYD</strong>Bakı
            </div>
            <div className="path">
              <Plane size={28} />
            </div>
            <div>
              <strong>IST</strong>İstanbul
            </div>
          </div>
          <div className="login-caption">
            <PlaneTakeoff size={18} />
            J2 075 <span /> Airbus A320
          </div>
        </div>
      </aside>
      <main>
        <form onSubmit={submit}>
          <Brand />
          <h1>Admin girişi</h1>
          <p>İdarəetmə panelinə daxil olun.</p>
          <label>
            E-poçt
            <input type="email" name="email" autoComplete="off" required />
          </label>
          <label>
            Şifrə
            <span className="password">
              <input
                name="password"
                type={visible ? "text" : "password"}
                autoComplete="off"
                required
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
          <button disabled={busy} className="btn primary">
            Daxil ol <ArrowRight size={18} />
          </button>
        </form>
      </main>
    </div>
  );
}
function App() {
  const [data, setData] = useState(readData);
  const [token, setToken] = useState(""),
    [email, setEmail] = useState("");
  const logged = !!token;
  const expire = useCallback(() => setToken(""), []);
  useEffect(() => {
    if (!logged) return;
    const id = setTimeout(() => setToken(""), 30 * 60 * 1000);
    return () => clearTimeout(id);
  }, [logged]);
  const [hash, setHash] = useState(location.hash);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const closeMenu = useRef<HTMLButtonElement>(null);
  const [logout, setLogout] = useState(false);
  const [page, id, seat] = hash.slice(1).split("/");
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia("(min-width: 991px)");
    const shut = () => {
      if (wide.matches) setOpen(false);
    };
    wide.addEventListener("change", shut);
    closeMenu.current?.focus();
    return () => {
      wide.removeEventListener("change", shut);
      toggle.current?.focus();
    };
  }, [open]);
  const user = { name: email.split("@")[0], role: "Admin" };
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
      actor: user.name || "Admin",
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
  function session(value: boolean, newToken = "", address = "") {
    record(
      value ? "Panelə giriş" : "Paneldən çıxış",
      value ? "İdarəetmə sessiyası açıldı" : "Sessiya bağlandı",
    );
    if (!value && token)
      void fetch(api + "/logout", {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
      }).catch(() => {});
    setOpen(false);
    setLogout(false);
    setToken(newToken);
    setEmail(address);
    location.hash = value ? "overview" : "login";
  }
  if (!logged) return <Login enter={(t, email) => session(true, t, email)} />;
  const flight = flights.find((f) => f.id === id);
  const member = data.team.find((m) => m.id === id);
  const ticket = flight && seat ? reservations(flight).get(seat) : null;
  function screen() {
    switch (page) {
      case "passengers":
        return <Passengers token={token} expire={expire} />;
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
    <div
      className="shell"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) setOpen(false);
      }}
    >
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
            ref={closeMenu}
            className="icon-button mobile"
            aria-label="Bağla"
            onClick={() => setOpen(false)}
          >
            <X />
          </button>
        </header>

        <nav aria-label="İdarəetmə paneli">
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
          <button
            aria-label="Hesabdan çıx"
            title="Hesabdan çıx"
            onClick={() => setLogout(true)}
          >
            <LogOut size={18} />
            <span>Hesabdan çıx</span>
          </button>
        </div>
      </aside>
      <main className="main" inert={open}>
        <header className="topbar">
          <div>
            <button
              ref={toggle}
              aria-expanded={open}
              className="mobile icon-button"
              aria-label="Menyu"
              onClick={() => setOpen(true)}
            >
              <Menu />
            </button>
            <b>{active[1]}</b>
          </div>
          <div>
            <Brand />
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
