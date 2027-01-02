import { Reveal } from "../../shared/ui/Motion";
import { SeatsSkeleton } from "../../shared/ui/Skeleton";
import React from "react";
import { View } from "react-native";
import { Btn, Card, C, s, T } from "../../shared/ui/ui";
import { Header } from "../../shared/ui/FlightUI";
import type { Journey } from "../../app/useJourney";
import { positionName, seatFee, seatById } from "../../shared/model";

import SeatMap from "./SeatMap";
export function SeatSelection({
  back,
  assigned,
  count,
  dest,
  origin,
  seatStep,
  seat,
  setSeat,
  setMessage,
  hasSeat,
  setHasSeat,
  seatFare: fare,
  reserved,
  activeFlight,
  seatsPending,
  inventoryStatus,
  suggestions,
  message,
  go,
  blocked,
  pickSeat,
  klass,
}: Pick<
  Journey,
  | "back"
  | "assigned"
  | "count"
  | "dest"
  | "origin"
  | "seatStep"
  | "seat"
  | "setSeat"
  | "setMessage"
  | "hasSeat"
  | "setHasSeat"
  | "seatFare"
  | "reserved"
  | "activeFlight"
  | "seatsPending"
  | "inventoryStatus"
  | "suggestions"
  | "message"
  | "go"
  | "blocked"
  | "pickSeat"
  | "klass"
>) {
  return (
    <View
      style={[s.page, { flex: 1, paddingBottom: 12, gap: 9, paddingTop: 10 }]}
    >
      <Header back={back} title={"Oturacaq seçimi"} />
      <T color={C.muted} size={13}>
        {activeFlight?.aircraft} · {activeFlight?.code} ·{" "}
        {assigned.length >= count
          ? dest + " → " + origin
          : origin + " → " + dest}{" "}
        · {seatStep}/{count} sərnişin
      </T>
      {!!message && <T>{message}</T>}
      {seatsPending ? (
        <SeatsSkeleton />
      ) : inventoryStatus ? (
        <T>{inventoryStatus}</T>
      ) : (
        <Reveal key={activeFlight?.id} style={{ flex: 1 }}>
          <SeatMap
            reserved={reserved}
            selected={hasSeat ? seat : null}
            initialRow={seat.row}
            onSelect={(choice) => {
              if (reserved.includes(choice.id) || choice.cabin !== klass)
                return;
              setMessage("");
              setSeat(choice);
              setHasSeat(true);
            }}
          />
        </Reveal>
      )}
      {seatsPending || inventoryStatus ? null : !hasSeat ? (
        <View style={{ paddingVertical: 6, gap: 10 }}>
          <T center color={C.muted}>
            Boş oturacaq seçin. 3D baxış bron yaratmır.
          </T>
          <View style={s.row}>
            {!inventoryStatus &&
              suggestions.map(({ id }) => (
                <View key={id} style={{ flex: 1 }}>
                  <Btn
                    secondary
                    onPress={() => {
                      setMessage("");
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
        <Reveal>
          <Card style={{ padding: 12, gap: 9 }}>
            <View style={s.spread}>
              <T size={19} bold>
                {seat.id} — {positionName(seat)}
              </T>
              <T bold color={C.action}>
                {seatFee(seat, fare)} ₼
              </T>
            </View>
            <Btn icon="cube" tone={C.pale} onPress={() => go("cabin")}>
              Oturacaqdan 3D baxış
            </Btn>
            <Btn
              tone={blocked ? "#FF867B" : undefined}
              disabled={blocked}
              onPress={pickSeat}
            >
              {blocked
                ? seat.cabin !== klass
                  ? klass + " sinfindən oturacaq seçin"
                  : "×  Bron edilib"
                : "Seçimlə davam et"}
            </Btn>
          </Card>
        </Reveal>
      )}
    </View>
  );
}
