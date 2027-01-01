import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import { ToastContainer } from "react-toastify";
import "./styles.css";
import "./responsive.css";
import { App } from "./app/App";
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    <ToastContainer limit={3} autoClose={3600} position="top-right" />
  </StrictMode>,
);
