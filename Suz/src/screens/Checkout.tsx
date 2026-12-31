import React from "react";
import { View } from "react-native";
import { Card, C, Field, s, T } from "../components/ui";
import { Header } from "../components/FlightUI";
import type { Journey } from "../booking/useJourney";
import { dayMonth } from "../model";
import { type Person } from "../booking/data";

function formatBirthday(text: string) {
  return text
    .replace(/\D/g, "")
    .slice(0, 8)
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2}\.\d{2})(\d)/, "$1.$2");
}
export function Passenger({
  back,
  personIdx,
  count,
  assigned,
  people,
  setPeople,

  flight,
  round,
  outbound,
  date,
}: Journey) {
  return (
    <>
      <Header back={back} title={"Sərnişin məlumatları"} />
      <View style={{ borderRadius: 12, backgroundColor: C.pale, padding: 13 }}>
        <T bold color={C.action}>
          {round ? outbound.code : flight.code} · {dayMonth(date)} ·{" "}
          {assigned[personIdx]}{" "}
          {count > 1 ? ` · ${personIdx + 1}/${count}` : ""}
        </T>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {(
          [
            "name",
            "surname",
            "dob",
            "gender",
            "doc",
            "email",
            "phone",
          ] as (keyof Person)[]
        ).map((k, i) => (
          <View key={k} style={{ width: i < 4 ? "48%" : "100%", flexGrow: 1 }}>
            <Field
              keyboardType={
                k === "dob"
                  ? "number-pad"
                  : k === "phone"
                    ? "phone-pad"
                    : k === "email"
                      ? "email-address"
                      : "default"
              }
              key={k}
              placeholder={k === "dob" ? "GG.AA.İİİİ" : undefined}
              label={
                [
                  "Ad",
                  "Soyad",
                  "Doğum tarixi",
                  "Cins",
                  "Pasport / şəxsiyyət vəsiqəsi",
                  "E-poçt",
                  "Telefon",
                ][i]
              }
              value={people[personIdx][k]}
              onChangeText={(v) =>
                setPeople((ps) =>
                  ps.map((p, j) =>
                    j === personIdx
                      ? { ...p, [k]: k === "dob" ? formatBirthday(v) : v }
                      : p,
                  ),
                )
              }
            />
          </View>
        ))}
      </View>
    </>
  );
}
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
}: Journey) {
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
