import { Sections } from "../../shared/ui/Motion";
import React from "react";
import { Pressable, View, ScrollView } from "react-native";
import { Card, C, s, T } from "../../shared/ui/ui";
import { Glyph } from "../../shared/ui/Scenery";

import { Header, RouteCard } from "../../shared/ui/FlightUI";
import type { Journey } from "../../app/useJourney";
import { airports } from "../../api/airports/catalog";
import {
  stopLabel,
  dateLabel,
  rules,
  type Fare,
  fareFee,
} from "../../shared/model";

export function Details({
  back,
  here,
  there,
  legDate,
  flight,
  fare,
  setFare,
}: Pick<
  Journey,
  "back" | "here" | "there" | "legDate" | "flight" | "fare" | "setFare"
>) {
  return (
    <Sections>
      <Header back={back} title={"Uçuş detalları"} />
      <RouteCard
        from={here}
        to={there}
        info={[dateLabel(legDate), flight.code, stopLabel(flight.direct)].join(
          "   ·   ",
        )}
      />
      <Card>
        {[here, there].map((code, i) => (
          <View key={code} style={[s.row, { gap: 13 }]}>
            <T size={18} bold>
              {i ? flight.end : flight.start}
            </T>
            <View
              style={{
                width: 10,
                height: 10,
                borderWidth: 2,
                borderColor: C.action,
                backgroundColor: i ? C.action : C.white,
                borderRadius: 6,
              }}
            />
            <View style={{ flex: 1, gap: 4 }}>
              <T bold>{airports[code]}</T>
              <T size={13} color={C.muted}>
                {i
                  ? flight.arrival.slice(0, 10)
                  : flight.terminal + " · " + flight.aircraft}
              </T>
            </View>
          </View>
        ))}
      </Card>
      <T size={23} bold>
        Tarif seçimi
      </T>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10 }}
      >
        {(Object.keys(rules) as Fare[]).map((f) => (
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ checked: fare === f }}
            key={f}
            onPress={() => setFare(f)}
          >
            <Card
              color={fare === f ? C.ink : "white"}
              style={{
                width: 171,
                minHeight: 150,
                justifyContent: "space-between",
              }}
            >
              <View style={s.spread}>
                <T color={fare === f ? "white" : C.ink} size={20} bold>
                  {f}
                </T>
                {fare === f && <Glyph name="check" color={C.lime} />}
              </View>
              <T color={fare === f ? "white" : C.muted} size={13}>
                {rules[f].description}
              </T>
              <T size={12} color={fare === f ? C.lime : C.muted}>
                {rules[f].refundable
                  ? "Minikdən əvvəl geri qaytarılır"
                  : "Geri qaytarılmır"}
              </T>
              <T bold color={fare === f ? C.lime : C.ink}>
                {flight.price + fareFee(f)} ₼
              </T>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    </Sections>
  );
}
