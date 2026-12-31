import { Brand } from "../../shared/ui/Brand";
import { Plane, PlaneTakeoff, Eye, EyeOff, ArrowRight } from "lucide-react";
import { useState, type FormEvent } from "react";
import { login } from "../../api/login/login";
import { ApiError } from "../../api/core/client";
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
