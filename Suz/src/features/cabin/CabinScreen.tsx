import { CabinSkeleton } from "../../shared/ui/Skeleton";
import { Reveal } from "../../shared/ui/Motion";
import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Glyph } from "../../shared/ui/Scenery";
import Viewer from "./Viewer";
import { Seat, seats, seatById, positionName } from "../../shared/model";
import { Btn, C, T, s } from "../../shared/ui/ui";
// Keep the three featured views a single tap apart. Other seats follow cabin order.
const featured: Record<string, [string, string]> = {
  "12A": ["11A", "12B"],
  "11A": ["12A", "12B"],
  "12B": ["11A", "12A"],
};
export default function CabinScreen({
  seat,
  price,
  setSeat,
  back,
  confirm,
  unavailable,
}: {
  seat: Seat;
  price: number;
  setSeat: (s: Seat) => void;
  back: () => void;
  confirm: () => void;
  unavailable: boolean;
}) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
      "loading",
    ),
    [retry, setRetry] = useState(0);
  const [focus, setFocus] = useState<"default" | "front" | "window">("default");
  const windowView =
    focus === "window" || (focus === "default" && "AF".includes(seat.letter));
  function switchSeat(dest: Seat) {
    setStatus("loading");
    setFocus("default");
    setSeat(dest);
  }
  const inset = useSafeAreaInsets(),
    idx = seats.findIndex((v) => v.id === seat.id),
    pair = featured[seat.id],
    prev = pair
      ? seatById[pair[0]]
      : seats[(idx + seats.length - 1) % seats.length],
    next = pair ? seatById[pair[1]] : seats[(idx + 1) % seats.length];
  return (
    <View style={{ flex: 1, backgroundColor: C.ink }}>
      <Viewer key={retry} seat={seat.id} focus={focus} onStatus={setStatus} />
      <View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          inset: 0,
          justifyContent: "space-between",
          paddingHorizontal: 12,
          paddingTop: inset.top + 12,
          paddingBottom: inset.bottom + 12,
        }}
      >
        <View
          style={[
            s.row,
            {
              backgroundColor: C.glass,
              borderRadius: 26,
              paddingHorizontal: 12,
              minHeight: 48,
            },
          ]}
        >
          <Pressable
            accessibilityLabel="Sxemə qayıt"
            onPress={back}
            accessibilityRole="button"
            style={{
              minWidth: 44,
              minHeight: 46,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Glyph name="close" color="white" />
          </Pressable>
          <T size={17} color={unavailable ? "#FF988D" : "#56EAC1"} bold>
            {seat.id}
          </T>
          <T size={13} color="white" bold>
            {" "}
            {seat.cabin} • {positionName(seat)}
          </T>
        </View>
        {status === "error" ? (
          <View style={s.panel}>
            <T>
              Bu cihazda 3D görünüş açıla bilmədi. WebGL 2 dəstəyini yoxlayın.
            </T>
            <Btn
              onPress={() => {
                setStatus("loading");
                setRetry(retry + 1);
              }}
            >
              Yenidən aç
            </Btn>
          </View>
        ) : status === "loading" ? (
          <CabinSkeleton />
        ) : null}
        <Reveal style={{ gap: 12 }} delay={65}>
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            disabled={status !== "ready"}
            onPress={() => setFocus(windowView ? "front" : "window")}
            style={{
              alignSelf: "center",
              backgroundColor: C.ink,
              borderRadius: 18,
              paddingVertical: 12,
              paddingHorizontal: 15,
            }}
          >
            <T size={13} color="white">
              ↔ 360° · {windowView ? "Önə bax" : "Pəncərəyə bax"}
            </T>
          </Pressable>
          <View
            style={{
              backgroundColor: C.glass,
              borderWidth: 1,
              borderColor: "#ffffff30",
              borderRadius: 25,
              padding: 12,
              gap: 10,
            }}
          >
            <View style={s.row}>
              <View style={{ flex: 1 }}>
                <Btn
                  secondary
                  disabled={status !== "ready"}
                  onPress={() => switchSeat(prev)}
                >
                  {"← " + prev.id}
                </Btn>
              </View>
              <View style={{ flex: 1 }}>
                <Btn
                  secondary
                  disabled={status !== "ready"}
                  onPress={() => switchSeat(next)}
                >
                  {next.id + " →"}
                </Btn>
              </View>
            </View>
            <Btn
              tone={unavailable ? "#FF867B" : "#56EAC1"}
              disabled={unavailable || status !== "ready"}
              onPress={confirm}
            >
              {unavailable
                ? seat.busy
                  ? "×  Bron edilib"
                  : "Oturacaq mövcud deyil"
                : seat.id +
                  " oturacağını seç   ·   " +
                  (price ? price + " ₼" : "Pulsuz")}
            </Btn>
          </View>
        </Reveal>
      </View>
    </View>
  );
}
