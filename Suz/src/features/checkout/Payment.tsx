import React from "react";
import { View } from "react-native";
import { Card, C, Field, s, T } from "../../shared/ui/ui";
import { Header } from "../../shared/ui/FlightUI";
import type { Journey } from "../../app/useJourney";

export function Payment({
  back,
  fare,
  baseCost,
  assigned,
  seatCost,
  tax,
  total,
  card,
  setCard,
  expiry,
  setExpiry,
  cvv,
  setCvv,
}: Pick<
  Journey,
  | "back"
  | "fare"
  | "baseCost"
  | "assigned"
  | "seatCost"
  | "tax"
  | "total"
  | "card"
  | "setCard"
  | "expiry"
  | "setExpiry"
  | "cvv"
  | "setCvv"
>) {
  return (
    <>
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
          [fare + " bileti", baseCost],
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
      <T size={20} bold>
        Ödəniş kartı
      </T>

      <Field
        label="Kart nömrəsi"
        value={card}
        onChangeText={setCard}
        keyboardType="number-pad"
      />
      <View style={s.row}>
        <View style={{ flex: 1 }}>
          <Field
            maxLength={5}
            label="Bitmə tarixi"
            value={expiry}
            onChangeText={setExpiry}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Field
            keyboardType="number-pad"
            label="CVV"
            value={cvv}
            onChangeText={setCvv}
            secureTextEntry
            maxLength={3}
          />
        </View>
      </View>
      <T size={13} color={C.muted}>
        Demo ödəniş • Nümunə kart məlumatları
      </T>
      <View style={{ flex: 1 }} />
    </>
  );
}
