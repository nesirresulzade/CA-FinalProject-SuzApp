import { Login } from "../features/auth/Login";
import { useTeam } from "../features/team/useTeam";
import { useAdminSession } from "../features/auth/useAdminSession";
import { Brand } from "../shared/ui/Brand";
import { Passengers } from "../features/passengers/Passengers";
import { useEffect, useState, useRef } from "react";

import {
  LayoutDashboard,
  Plane,
  ChartColumn,
  Users,
  Contact,
  ScrollText,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { Avatar, Dialog } from "../shared/ui/UI";
import { Overview } from "../features/overview/Overview";
import { FlightPage, TicketPage } from "../features/flights/Flight";
import { Team } from "../features/team/Team";
import { reservations } from "../api/tickets/mockTickets";
import { flights } from "../api/flights/mockFlights";

import { Flights } from "../features/flights/Flights";
import { Revenue } from "../features/revenue/Revenue";
import { MemberPage } from "../features/team/MemberPage";
import { ActivityPage } from "../features/activity/ActivityPage";
const menu = [
  ["overview", "İcmal", LayoutDashboard],
  ["flights", "Uçuşlar", Plane],
  ["revenue", "Gəlir və tələbat", ChartColumn],
  ["passengers", "Sərnişinlər", Contact],
  ["team", "Əməkdaşlar", Users],
  ["activity", "Fəaliyyət jurnalı", ScrollText],
] as const;
export function App() {
  const { token, email, logged, expire, enter, leave } = useAdminSession();
  const { data, record } = useTeam(email.split("@")[0]);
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
  function closeSession() {
    record("Paneldən çıxış", "Sessiya bağlandı");
    setOpen(false);
    setLogout(false);
    leave();
  }
  if (!logged)
    return (
      <Login
        enter={(token, address, expiresIn) => {
          enter(token, address, expiresIn);
          record("Panelə giriş", "İdarəetmə sessiyası açıldı");
        }}
      />
    );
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
            <button className="btn primary" onClick={() => closeSession()}>
              Çıxış et
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
