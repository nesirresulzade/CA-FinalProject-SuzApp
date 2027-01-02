import { Sections } from "../../shared/ui/Motion";
import React from "react";
import { View } from "react-native";
import { Card, C, s, T } from "../../shared/ui/ui";
import { Header } from "../../shared/ui/FlightUI";
import type { Journey } from "../../app/useJourney";

export function Payment({
  back,
  fare,
  round,
  outFare,
  baseCost,
  assigned,
  seatCost,
  tax,
  total,
  expires,
}: Pick<
  Journey,
  | "back"
  | "fare"
  | "round"
  | "outFare"
  | "baseCost"
  | "assigned"
  | "seatCost"
  | "tax"
  | "total"
  | "expires"
>) {
  return (
    <Sections>
      <Header back={back} title={"Ödəniş"} />
      <Card
        color={C.ink}
        style={{
          minHeight: 191,
          justifyContent: "space-between",
          marginVertical: 4,
        }}
      >
        {[
          [(round ? outFare + " / " : "") + fare + " bileti", baseCost],
          ["Oturacaq · " + assigned.join(", "), seatCost],
          ["Vergilər", tax],
          ["Yekun məbləğ", total],
        ].map(([k, v], i) => (
          <View
            key={k}
            style={[
              s.spread,
              i === 3 && {
                paddingTop: 14,
                borderTopWidth: 1,
                borderColor: "#516480",
              },
            ]}
          >
            <T color={i === 3 ? C.lime : "white"} bold={i === 3}>
              {k}
            </T>
            <T size={i === 3 ? 23 : 16} color={i === 3 ? C.lime : "white"} bold>
              {v} ₼
            </T>
          </View>
        ))}
      </Card>
      <T bold>
        Bronun bitmə vaxtı · {expires && new Date(expires).toLocaleTimeString()}
      </T>
      <T color={C.muted}>
        Ödəniş simulyasiyasıdır. Kartdan pul tutulmur. Geri qayıtsanız, bron
        buraxılacaq.
      </T>
    </Sections>
  );
}
