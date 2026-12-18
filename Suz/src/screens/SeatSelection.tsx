import React from "react";
import { View } from "react-native";
import { Btn, Card, C, s, T } from "../components/ui";
import { Header } from "../components/FlightUI";
import type { Journey } from "../booking/useJourney";
import { positionName, seatFee, seatById } from "../model";

import SeatMap from "../cabin/SeatMap";
export function SeatSelection({
  back,
  assigned,
  count,
  dest,
  origin,
  seatStep,
  seat,
  setSeat,
  hasSeat,
  setHasSeat,
  fare,
  go,
  blocked,
  pickSeat,
  klass,
}: Journey) {
  return (
    <View
      style={[s.page, { flex: 1, paddingBottom: 12, gap: 9, paddingTop: 10 }]}
    >
      <Header back={back} title={"Oturacaq seçimi"} />
      <T color={C.muted} size={13}>
        Airbus A320 ·{" "}
        {assigned.length >= count
          ? dest + " → " + origin
          : origin + " → " + dest}{" "}
        · {seatStep}/{count} sərnişin
      </T>
      <SeatMap
        reserved={assigned.slice(Math.floor(assigned.length / count) * count)}
        selected={hasSeat ? seat : null}
        initialRow={seat.row}
        onSelect={(choice) => {
          setSeat(choice);
          setHasSeat(true);
        }}
      />
      {!hasSeat ? (
        <View style={{ paddingVertical: 18, gap: 10 }}>
          <T center color={C.muted}>
            {klass === "Ekonom"
              ? "Baxış üçün 12A, 11A və ya 12B seçin."
              : "Baxış üçün biznes sinfindən oturacaq seçin."}
          </T>
          <View style={s.row}>
            {(klass === "Ekonom"
              ? ["11A", "12A", "12B"]
              : ["1A", "1B", "2A"]
            ).map((id) => (
              <View key={id} style={{ flex: 1 }}>
                <Btn
                  secondary
                  onPress={() => {
                    setSeat(seatById[id]);
                    setHasSeat(true);
                  }}
                >
                  {id}
                </Btn>
              </View>
            ))}
          </View>
        </View>
      ) : (
        <Card style={{ padding: 10, gap: 10 }}>
          <View style={s.spread}>
            <T size={19} bold>
              {seat.id} — {positionName(seat)}
            </T>
            <T bold>{seatFee(seat, fare)} ₼</T>
          </View>
          <Btn icon="cube" tone="#D4EBE5" onPress={() => go("cabin")}>
            Oturacaqdan 3D baxış
          </Btn>
          <Btn disabled={blocked} onPress={pickSeat}>
            {blocked
              ? seat.cabin !== klass
                ? klass + " sinfindən oturacaq seçin"
                : "Oturacaq mövcud deyil"
              : "Oturacağı təsdiqlə"}
          </Btn>
        </Card>
      )}
    </View>
  );
}
