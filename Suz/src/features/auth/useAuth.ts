import { useState, useEffect } from "react";
import { BackHandler } from "react-native";
import { authenticate, type Session } from "./session";
import { passwordChecks } from "./password";
export function useAuth(
  initialPage: "splash" | "auth",
  enter: (session: Session) => void,
) {
  const [page, setPage] = useState<"splash" | "intro" | "auth">(initialPage),
    [slide, setSlide] = useState(0),
    [register, setRegister] = useState(false);
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [regName, setRegName] = useState("");
  const [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  async function login() {
    if (busy) return;
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      !password ||
      (register &&
        (!regName.trim() ||
          regName.trim().length > 150 ||
          passwordChecks(password).some(([, ok]) => !ok)))
    ) {
      setMessage("Məlumatları və şifrə tələblərini yoxla.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const { profile, accessToken } = await authenticate(
        email.trim(),
        password,
        register ? regName.trim() : undefined,
      );
      enter({ profile, accessToken });
    } catch (e) {
      setMessage(
        e instanceof Error && e.name === "Error"
          ? e.message
          : "Serverlə əlaqə qurulmadı. Bağlantını yoxla.",
      );
    } finally {
      setBusy(false);
    }
  }
  function back() {
    if (busy) return;
    setMessage("");
    setPassword("");
    if (register) setRegister(false);
    else setPage(page === "auth" ? "intro" : "splash");
  }
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (page === "splash") return false;
      back();
      return true;
    });
    return () => sub.remove();
  });
  return {
    page,
    go: setPage,
    slide,
    setSlide,
    register,
    setRegister,
    email,
    setEmail,
    password,
    setPassword,
    regName,
    setRegName,
    message,
    setMessage,
    busy,
    login,
    back,
  };
}
export type AuthState = ReturnType<typeof useAuth>;
