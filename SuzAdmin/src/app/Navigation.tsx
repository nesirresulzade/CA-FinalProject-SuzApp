import {
  MapPin,
  Tags,
  LayoutDashboard,
  Plane,
  ChartColumn,
  Users,
  Contact,
  ScrollText,
} from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { ChevronDown, Settings2 } from "lucide-react";
import "./navigation.css";

export const menu = [
  ["overview", "İcmal", LayoutDashboard],
  ["flights", "Uçuşlar", Plane],
  ["airports", "Hava limanları", MapPin],
  ["fares", "Tariflər", Tags],
  ["revenue", "Gəlir və tələbat", ChartColumn],
  ["passengers", "Sərnişinlər", Contact],
  ["team", "Əməkdaşlar", Users],
  ["activity", "Fəaliyyət jurnalı", ScrollText],
] as const;
export function Navigation({
  allowed,
  current,
  close,
}: {
  allowed: string[];
  current: string;
  close: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const group = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!expanded) return;
    function outside(e: PointerEvent) {
      if (!group.current?.contains(e.target as Node)) setExpanded(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [expanded]);
  const links = menu.filter(([key]) => allowed.includes(key));
  const secondary = links.filter(([key]) =>
    ["airports", "fares", "team", "activity"].includes(key),
  );
  function link([key, text, Icon]: (typeof menu)[number]) {
    return (
      <a
        key={key}
        aria-current={key === current ? "page" : undefined}
        href={"#" + key}
        onClick={() => {
          close();
          setExpanded(false);
        }}
      >
        <Icon size={19} />
        {text}
      </a>
    );
  }
  return (
    <nav aria-label="İdarəetmə paneli">
      {links.filter((item) => !secondary.includes(item)).map(link)}
      {secondary.length === 1
        ? link(secondary[0])
        : secondary.length > 1 && (
            <div
              className="nav-group"
              ref={group}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget))
                  setExpanded(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape" && expanded) {
                  setExpanded(false);
                  trigger.current?.focus();
                }
              }}
            >
              <button
                ref={trigger}
                className="nav-toggle"
                data-active={secondary.some(([key]) => key === current)}
                aria-expanded={expanded}
                aria-controls="admin-links"
                onClick={() => setExpanded(!expanded)}
              >
                <Settings2 size={18} />
                İdarəetmə
                <ChevronDown size={15} />
              </button>
              <div id="admin-links" className="nav-links">
                {secondary.map(link)}
              </div>
            </div>
          )}
    </nav>
  );
}
