import { useState, type ReactNode } from "react";
import { ApiError } from "../../api/core/client";
import "./management.css";
export function Editor({
  title,
  children,
  submit,
  close,
  save,
  remove,
  removeLabel = "Sil",
  warning,
}: {
  title: string;
  children: ReactNode;
  submit?: string;
  close: () => void;
  save: (values: FormData) => Promise<void>;
  remove?: () => Promise<void>;
  removeLabel?: string;
  warning?: string;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [confirm, ask] = useState(false);
  async function run(fn: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : "Sorğu tamamlanmadı. Bağlantını yoxlayın.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="card manage"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        if (!confirm) void run(() => save(data));
      }}
    >
      <h2>{title}</h2>
      <fieldset disabled={busy || confirm}>{children}</fieldset>
      {error && <p role="alert">{error}</p>}
      {confirm && remove ? (
        <div className="danger-zone">
          <p>{warning}</p>
          <div className="actions">
            <button
              type="button"
              className="btn"
              disabled={busy}
              onClick={() => ask(false)}
            >
              Geri
            </button>
            <button
              type="button"
              className="btn danger"
              disabled={busy}
              onClick={() => run(remove)}
            >
              Təsdiqlə və sil
            </button>
          </div>
        </div>
      ) : (
        <div className="actions">
          {remove && (
            <button
              type="button"
              disabled={busy}
              className="btn danger"
              onClick={() => {
                ask(true);
                setError("");
              }}
            >
              {removeLabel}
            </button>
          )}
          <button className="btn" type="button" disabled={busy} onClick={close}>
            Ləğv et
          </button>
          <button className="btn primary" disabled={busy} type="submit">
            {busy ? "Saxlanılır…" : submit || "Yadda saxla"}
          </button>
        </div>
      )}
    </form>
  );
}
export function Price({
  name,
  label,
  value,
  base = false,
  locked = false,
}: {
  name: string;
  label: string;
  value?: number;
  base?: boolean;
  locked?: boolean;
}) {
  return (
    <label>
      {label} · ₼
      <input
        name={name}
        readOnly={locked}
        required
        type="number"
        step="0.01"
        min={base ? 0.01 : 0}
        max="100000"
        defaultValue={value}
      />
    </label>
  );
}
