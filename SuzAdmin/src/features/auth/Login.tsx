import { FlightDivider } from "./FlightDivider";
import { Brand } from "../../shared/ui/Brand";
import { Plane, PlaneTakeoff, Eye, EyeOff, ArrowRight } from "lucide-react";
import { useState, type FormEvent } from "react";
import { login } from "../../api/login/login";
import { ApiError } from "../../api/core/client";
function FlightScene() {
  return (
    <aside>
      <div className="flight-clouds" aria-hidden="true" />
      <FlightDivider />
      <Brand />
      <div className="scene">
        <div className="airports">
          <div>
            <strong>GYD</strong>Bakı
          </div>
          <svg className="flight-arc" viewBox="0 0 240 76" aria-hidden="true">
            <path
              id="login-route"
              d="M10 56 Q120 -10 230 56"
              fill="none"
              stroke="currentColor"
              strokeDasharray="3 4"
            />
            <circle cx="10" cy="56" r="3" fill="currentColor" />
            <circle cx="230" cy="56" r="3" fill="currentColor" />
            <g className="flight-marker">
              <Plane
                x="-14"
                y="-14"
                size={28}
                transform="rotate(45)"
                fill="currentColor"
                strokeWidth={1.5}
              />
            </g>
          </svg>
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
  );
}

export function Login({
  enter,
}: {
  enter: (token: string, email: string, expiresIn: number) => void;
}) {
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
      const { accessToken, expiresIn } = await login(
        email,
        String(data.get("password")),
      );
      enter(accessToken, email, expiresIn);
    } catch (error) {
      setError(
        error instanceof ApiError && error.status === 429
          ? "Bir dəqiqə sonra yenidən cəhd edin."
          : error instanceof ApiError && [400, 401, 403].includes(error.status)
            ? "Admin hesabını və şifrəni yoxlayın."
            : "Serverlə əlaqə qurulmadı.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <div className="login">
      <FlightScene />
      <main>
        <form onSubmit={submit}>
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
