import React, { useEffect, useRef } from "react";
import { WebView } from "react-native-webview";
import html from "../../generated/cabin";
export interface ViewerProps {
  seat: string;
  focus: "default" | "front" | "window";
  onStatus: (s: "ready" | "error") => void;
}
const source = { html };
export default function Viewer({ seat, focus, onStatus }: ViewerProps) {
  const target = seat + ":" + focus;
  const ref = useRef<WebView<{}>>(null);
  const send = () =>
    ref.current?.injectJavaScript(
      "window.suzSeat?.(" + JSON.stringify(target) + "); true;",
    );
  useEffect(send, [target]);
  return (
    <WebView<{}>
      ref={ref}
      source={source}
      originWhitelist={["*"]}
      javaScriptEnabled
      scrollEnabled={false}
      bounces={false}
      onShouldStartLoadWithRequest={(r) =>
        r.url === "about:blank" || r.url.startsWith("data:text/html")
      }
      onError={() => onStatus("error")}
      onRenderProcessGone={() => onStatus("error")}
      onContentProcessDidTerminate={() => onStatus("error")}
      onMessage={(e) => {
        if (e.nativeEvent.data === "suz:ready") {
          send();
        }
        if (e.nativeEvent.data === "suz:shown:" + seat) onStatus("ready");
        if (e.nativeEvent.data === "suz:error") onStatus("error");
      }}
      style={{ flex: 1, backgroundColor: "#102f38" }}
    />
  );
}
