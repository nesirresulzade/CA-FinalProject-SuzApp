import React from "react";
import { View } from "react-native";
import { Btn, Card, C, Field, s, T } from "../components/ui";
import { Header, Notice } from "../components/FlightUI";
import type { Journey } from "../booking/useJourney";
import { dateISO, dateLabel } from "../model";
import { demoPerson, validDate, type Person } from "../booking/data";

export function Passenger({
  back,
  personIdx,
  count,
  assigned,
  people,
  setPeople,
  setMessage,
  message,
  setPersonIdx,
  go,
  flight,
  round,
  outbound,
  date,
}: Journey) {
  return (
    <>
      <Header back={back} title={"Sərnişin məlumatları"} />
      <T color={C.muted}>
        {round ? outbound.code : flight.code} · {dateLabel(date)} ·{" "}
        {assigned[personIdx]} {count > 1 ? ` · ${personIdx + 1}/${count}` : ""}
      </T>
      {(Object.keys(demoPerson) as (keyof Person)[]).map((k, i) => (
        <Field
          keyboardType={
            k === "phone"
              ? "phone-pad"
              : k === "email"
                ? "email-address"
                : "default"
          }
          key={k}
          label={
            [
              "Ad",
              "Soyad",
              "Doğum tarixi (YYYY-MM-DD)",
              "Cins",
              "Sənəd nömrəsi",
              "E-poçt",
              "Telefon",
            ][i]
          }
          value={people[personIdx][k]}
          onChangeText={(v) =>
            setPeople((ps) =>
              ps.map((p, j) => (j === personIdx ? { ...p, [k]: v } : p)),
            )
          }
        />
      ))}
      <Notice message={message} />
      <Btn
        onPress={() => {
          const p = people[personIdx];
          if (
            Object.values(p).some((v) => !v.trim()) ||
            !validDate(p.dob) ||
            p.dob > dateISO(0) ||
            !/^.+@.+\..+$/.test(p.email) ||
            p.phone.replace(/\D/g, "").length < 7
          ) {
            setMessage("Sərnişin məlumatlarını yoxlayın.");
            return;
          }
          setMessage("");
          if (personIdx + 1 < count) setPersonIdx(personIdx + 1);
          else go("pay");
        }}
      >
        {personIdx + 1 < count ? "Növbəti sərnişin" : "Ödənişə keç"}
      </Btn>
    </>
  );
}
export function Payment({
  back,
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
  message,
  busy,
  book,
}: Journey) {
  return (
    <>
      <Header back={back} title={"Ödəniş"} />
      <Card color={C.ink}>
        {[
          ["Bilet və tarif", baseCost],
          ["Oturacaq · " + assigned.join(", "), seatCost],
          ["Vergilər", tax],
          ["Yekun məbləğ", total],
        ].map(([k, v], i) => (
          <View key={k} style={s.spread}>
            <T color={i === 3 ? C.lime : "white"} bold={i === 3}>
              {k}
            </T>
            <T color={i === 3 ? C.lime : "white"} bold>
              {v} ₼
            </T>
          </View>
        ))}
      </Card>
      <T size={20} bold>
        Demo ödəniş kartı
      </T>
      <T size={13} color={C.muted}>
        Hazır test kartı ilə davam edin. Real ödəniş aparılmır.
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
      <Notice message={message} />
      <Btn disabled={busy} onPress={book}>
        {busy ? "Saxlanılır…" : `Ödənişi təsdiqlə   ·   ${total} ₼`}
      </Btn>
    </>
  );
}
