import React from "react";
import { View } from "react-native";
import { Btn, Card, C, s, T } from "../components/ui";
import { Header } from "../components/FlightUI";
import type { Journey } from "../booking/useJourney";
import { positionName, seatFee } from "../model";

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
        selected={seat}
        onSelect={setSeat}
      />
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
    </View>
  );
}
