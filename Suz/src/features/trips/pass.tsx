import React from "react";
import Svg, { Path, Rect } from "react-native-svg";
import QRCode from "qrcode";
import type { Ticket } from "../../shared/model";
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
