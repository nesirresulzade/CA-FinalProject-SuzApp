import { useEffect, useRef, type ReactNode } from "react";
import { reportDate } from "../../api/flights/flights";
import {
  CalendarDays,
  ArrowLeft,
  ChevronRight,
  X,
  type LucideIcon,
} from "lucide-react";
export function Heading({
  title,
  subtitle,
  back,
  children,
}: {
  title: string;
  subtitle: string;
  back?: string;
  children?: ReactNode;
}) {
  return (
    <section className="heading">
      <div>
        {back && (
          <a href={back} className="back">
            <ArrowLeft size={16} />
            Geri
          </a>
        )}
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {children ??
        (!back && (
          <div className="report-date">
            <CalendarDays size={17} />
            {reportDate()}
          </div>
        ))}
    </section>
  );
}
export function Stat({
  label,
  value,
  caption,
  icon: Icon,
  tone = "",
}: {
  label: string;
  value: string | number;
  caption: string;
  icon: LucideIcon;
  tone?: string;
}) {
  return (
    <div className={"card stat " + tone}>
      <div className="stat-top">
        <Icon size={17} />
        {label}
      </div>
      <strong>{value}</strong>
      <p>{caption}</p>
    </div>
  );
}
export function Avatar({ name }: { name: string }) {
  return (
    <span className="avatar" aria-hidden="true">
      {name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((n) => n[0])
        .join("")}
    </span>
  );
}
export function Status({ value }: { value: string }) {
  const color = ["Gecikir", "Deaktiv"].includes(value)
    ? "orange"
    : value === "Plan üzrə"
      ? "blue"
      : "green";
  return <span className={"badge " + color}>{value}</span>;
}
export function Next({ href, text }: { href: string; text: string }) {
  return (
    <a className="next" href={href}>
      {text}
      <ChevronRight size={16} />
    </a>
  );
}
export function Dialog({
  busy = false,
  editor = false,
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  busy?: boolean;
  editor?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={editor ? "editor-dialog" : undefined}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
      onClick={(e) => {
        if (!busy && e.target === ref.current) close();
      }}
    >
      <div className="dialog-inner">
        <header>
          <h2>{title}</h2>
          <button
            disabled={busy}
            className="icon-button"
            onClick={close}
            aria-label="Bağla"
          >
            <X size={20} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
