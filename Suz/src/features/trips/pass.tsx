import React from "react";
import Svg, { Path, Rect } from "react-native-svg";
import QRCode from "qrcode";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";
import { Ticket, dateLabel, boardingTime } from "../../shared/model";
const data = (t: Ticket) =>
  JSON.stringify({
    ticketId: t.id,
    ref: t.ref,
    flight: t.flight,
    from: t.from,
    to: t.to,
    date: t.date,
    seat: t.seat,
  });
export function PassQR({ ticket }: { ticket: Ticket }) {
  const { modules } = QRCode.create(data(ticket));
  let d = "";
  for (let r = 0; r < modules.size; r++)
    for (let c = 0; c < modules.size; c++)
      if (modules.get(r, c)) d += "M" + (c + 4) + " " + (r + 4) + "h1v1h-1z";
  return (
    <Svg
      width={178}
      height={178}
      viewBox={"0 0 " + (modules.size + 8) + " " + (modules.size + 8)}
    >
      <Rect width="100%" height="100%" fill="#fff" />
      <Path d={d} fill="#102f38" />
    </Svg>
  );
}
const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (v) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        v
      ]!,
  );
export async function printPass(t: Ticket) {
  const qr = await QRCode.toString(data(t), { type: "svg" });
  const html =
    '<html><meta charset="UTF-8"><style>body{font:18px Arial;color:#102f38;padding:32px}h1{font-size:40px}svg{width:180px}small{color:#526968}</style><h2>süz</h2><small>SÜZ · MİNİK TALONU</small><h1>' +
    t.from +
    " → " +
    t.to +
    "</h1><p>" +
    escape(t.name) +
    "</p><p>" +
    escape(t.flight) +
    " · " +
    dateLabel(t.date) +
    " · " +
    t.time +
    "</p><p>Minik " +
    boardingTime(t.time) +
    " · Qapı " +
    escape(t.gate ?? "—") +
    " · Oturacaq " +
    t.seat +
    "</p>" +
    qr +
    "<p>" +
    escape(t.ref) +
    "</p></html>";
  if (Platform.OS === "web") {
    const frame = document.createElement("iframe");
    frame.style.cssText =
      "position:fixed;width:1px;height:1px;right:0;bottom:0;border:0";
    frame.onload = () => {
      const win = frame.contentWindow;
      if (win) {
        win.onafterprint = () => frame.remove();
        win.focus();
        win.print();
      }
    };
    frame.srcdoc = html;
    document.body.appendChild(frame);
    return;
  }
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync())
    await Sharing.shareAsync(uri, { mimeType: "application/pdf" });
  else await Print.printAsync({ uri });
}
