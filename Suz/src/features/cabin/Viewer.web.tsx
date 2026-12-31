import React, { useEffect, useRef } from "react";
import html from "../../generated/cabin";
import type { ViewerProps } from "./Viewer";
export default function Viewer({ seat, focus, onStatus }: ViewerProps) {
  const target = seat + ":" + focus;
  const ref = useRef<HTMLIFrameElement>(null);
  const send = () =>
    ref.current?.contentWindow?.postMessage("seat:" + target, "*");
  useEffect(() => {
    send();
    const handler = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow) return;
      if (e.data === "suz:ready") {
        send();
      }
      if (e.data === "suz:shown:" + seat) onStatus("ready");
      if (e.data === "suz:error") onStatus("error");
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [target, onStatus]);
  return (
    <iframe
      title="Süz • interaktiv 3D kabin"
      ref={ref}
      srcDoc={html}
      sandbox="allow-scripts"
      onLoad={send}
      style={{ width: "100%", height: "100%", border: 0, display: "block" }}
    />
  );
}
