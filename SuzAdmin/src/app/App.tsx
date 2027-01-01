import { Login } from "../features/auth/Login";
import { useOperations } from "../features/flights/useOperations";
import { Airports } from "../features/catalog/Airports";
import { Fares } from "../features/catalog/Fares";
import { FlightEditor, Archive } from "../features/flights/FlightEditor";
import { MapPin, Tags } from "lucide-react";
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
import { FlightStatus } from "../features/flights/FlightStatus";
import { FlightPage, TicketPage } from "../features/flights/Flight";
import { Team } from "../features/team/Team";

import { Flights } from "../features/flights/Flights";
import { Revenue } from "../features/revenue/Revenue";
import { MemberPage } from "../features/team/MemberPage";
import { ActivityPage } from "../features/activity/ActivityPage";
const menu = [
  ["overview", "İcmal", LayoutDashboard],
  ["flights", "Uçuşlar", Plane],
  ["airports", "Hava limanları", MapPin],
  ["fares", "Tariflər", Tags],
  ["revenue", "Gəlir və tələbat", ChartColumn],
  ["passengers", "Sərnişinlər", Contact],
  ["team", "Əməkdaşlar", Users],
  ["activity", "Fəaliyyət jurnalı", ScrollText],
] as const;
export function App() {
  const { token, email, logged, expire, enter, leave } = useAdminSession();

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
  const [notice, setNotice] = useState(""),
    [archive, setArchive] = useState(false);
  function done(message: string, date?: string) {
    if (date) op.setDate(date);
    op.reload();
    setNotice(message);
    setArchive(false);
  }
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 4500);
    return () => clearTimeout(timer);
  }, [notice]);
  const op = useOperations(token, expire, page, id);
  const user = { name: op.me?.displayName || email, role: op.me?.role || "" };
  const active = menu.find(([key]) => key === op.active) ?? menu[0];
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
    setOpen(false);
    setLogout(false);
    leave();
  }
  if (!logged)
    return (
      <Login
        enter={(token, address, expiresIn) => {
          enter(token, address, expiresIn);
        }}
      />
    );
  function screen() {
    if (op.error)
      return (
        <p role="alert">
          {op.error}{" "}
          <button className="btn" onClick={op.retry}>
            Yenidən yoxla
          </button>
        </p>
      );
    const loading = <p>Yüklənir…</p>;
    const { flights, seats, team } = op;
    switch (op.active) {
      case "airports":
        return <Airports token={token} expire={expire} />;
      case "fares":
        return <Fares token={token} expire={expire} />;
      case "passengers":
        return <Passengers token={token} expire={expire} />;
      case "flights": {
        if (!flights || (!id && !seats)) return loading;
        const flight = flights.find((f) => f.id === id);
        if (flight) {
          if (!op.manifest) return loading;
          if (
            !Array.isArray(op.manifest.seats) ||
            !op.manifest.seats.length ||
            String(op.manifest.flightId) !== id
          )
            return (
              <p role="alert">
                Kabin məlumatı uyğun deyil. API-ni yenidən başladın.
              </p>
            );
          const place = op.manifest.seats.find((s) => s.code === seat);
          if (page === "ticket" && place?.status === "sold")
            return (
              <TicketPage booking={{ ...flight, ...place.ticket, seat }} />
            );
          return (
            <>
              {user.role !== "Support" && flight.status !== "Uçub" && (
                <>
                  <FlightEditor
                    flight={flight}
                    date={op.date}
                    expire={expire}
                    token={token}
                    done={done}
                  />
                  <FlightStatus
                    flight={flight}
                    token={token}
                    done={op.reload}
                  />
                </>
              )}
              <FlightPage
                flight={flight}
                cabin={op.manifest}
                refresh={op.refreshSeats}
                refreshing={op.refreshing}
              />
            </>
          );
        }
        if (!seats) return <a href="#flights">Reys siyahısına qayıt</a>;
        return (
          <>
            <div className="manage-bar">
              <label>
                Uçuş tarixi · Bakı vaxtı{" "}
                <input
                  type="date"
                  value={op.date}
                  onChange={(e) => e.target.value && op.setDate(e.target.value)}
                />
              </label>
              {user.role !== "Support" && (
                <button className="btn" onClick={() => setArchive(!archive)}>
                  {archive ? "Aktiv reyslər" : "Arxiv"}
                </button>
              )}
            </div>
            {archive && user.role !== "Support" ? (
              <Archive
                token={token}
                expire={expire}
                date={op.date}
                done={done}
              />
            ) : (
              <>
                {user.role !== "Support" && (
                  <FlightEditor
                    token={token}
                    date={op.date}
                    expire={expire}
                    done={done}
                  />
                )}
                <Flights flights={flights} capacity={seats.length} />
              </>
            )}
          </>
        );
      }
      case "revenue":
        return op.report ? <Revenue report={op.report} /> : loading;
      case "team": {
        if (!team) return loading;
        const member = team.find((m) => m.id === id);
        return member && member.id !== op.me?.id ? (
          <MemberPage
            key={member.id}
            member={member}
            token={token}
            done={done}
          />
        ) : (
          <>
            <MemberPage key="create" token={token} done={done} />
            <Team self={op.me?.id} team={team} />
          </>
        );
      }
      case "activity":
        return op.logs && team ? (
          <ActivityPage logs={op.logs} team={team} />
        ) : (
          loading
        );
      default:
        return flights && seats && op.series ? (
          <Overview
            flights={flights}
            series={op.series}
            capacity={seats.length}
          />
        ) : (
          loading
        );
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
          {menu
            .filter(([k]) => op.allowed.includes(k))
            .map(([key, text, Icon]) => (
              <a
                key={key}
                aria-current={key === active[0] ? "page" : undefined}
                href={"#" + key}
                onClick={() => {
                  setOpen(false);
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
          {notice && (
            <div role="status" className="manage-success">
              {notice}
            </div>
          )}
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
