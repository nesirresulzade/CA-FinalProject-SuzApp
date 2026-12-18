import React from "react";
import { Pressable, View, ScrollView } from "react-native";
import { Btn, Card, C, s, T, Tabs } from "../components/ui";
import { Icon } from "../components/Artwork";
import { Header, RouteCard } from "../components/FlightUI";
import type { Journey } from "../booking/useJourney";
import { routePrice, airports } from "../booking/data";
import {
  stopLabel,
  cities,
  dateISO,
  dateLabel,
  fares,
  fareFee,
} from "../model";

export function Results({
  back,
  here,
  there,
  leg,
  count,
  klass,
  dates,
  date,
  setDate,
  returnDate,
  setReturnDate,
  sort,
  setSort,
  choices,
  setFlight,
  go,
}: Journey) {
  return (
    <>
      <Header back={back} title={here + " → " + there} />
      <T color={C.muted}>
        {cities[here]} — {cities[there]} {leg ? "· Dönüş" : ""} · {count}{" "}
        sərnişin · {klass}
      </T>
      <View style={s.row}>
        {dates.map((d, i) => (
          <Pressable
            disabled={d < (leg ? date : dateISO(0))}
            key={d}
            style={{
              flex: 1,
              opacity: d < (leg ? date : dateISO(0)) ? 0.45 : 1,
            }}
            onPress={() => {
              if (leg) setReturnDate(d);
              else {
                setDate(d);
                if (returnDate < d) setReturnDate(d);
              }
            }}
          >
            <Card color={i === 1 ? C.ink : "white"}>
              <T color={i === 1 ? "white" : C.ink} bold size={13}>
                {dateLabel(d, true)}
              </T>
              <T size={12} color={i === 1 ? C.lime : C.muted}>
                {routePrice(here, there, d)} ₼
              </T>
            </Card>
          </Pressable>
        ))}
      </View>
      <Tabs
        values={["Ən ucuz", "Ən sürətli", "Birbaşa uçuşlar"]}
        value={sort}
        onSelect={setSort}
      />
      {choices.map((f) => (
        <Pressable
          key={f.code}
          onPress={() => {
            setFlight(f);
            go("details");
          }}
        >
          <Card>
            <View style={s.row}>
              <Icon name="plane" size={20} />
              <T size={13} color={C.muted} bold>
                {f.airline}
              </T>
            </View>
            <T size={25} bold>
              {f.start} → {f.end}
            </T>
            <View style={s.spread}>
              <T size={13}>
                {Math.floor(f.duration / 60)}s{" "}
                {String(f.duration % 60).padStart(2, "0")}d ·{" "}
                {f.direct ? "Birbaşa" : "1 dayanacaq"}
              </T>
              <T bold>{f.price} ₼</T>
            </View>
          </Card>
        </Pressable>
      ))}
    </>
  );
}
export function Details({
  back,
  here,
  there,
  legDate,
  flight,
  fare,
  setFare,
  detailsNext,
  round,
  leg,
}: Journey) {
  return (
    <>
      <Header back={back} title={"Uçuş detalları"} />
      <RouteCard
        from={here}
        to={there}
        info={[dateLabel(legDate), flight.code, stopLabel(flight.direct)].join(
          "   ·   ",
        )}
      />
      <Card>
        <T bold>
          {flight.start} ● {airports[here]} · Terminal 1
        </T>
        <T color={C.muted}> ┊ {flight.code} · Airbus A320</T>
        <T bold>
          {flight.end} ● {airports[there]}
        </T>
        <T size={13} color={C.muted}>
          Beynəlxalq terminal
        </T>
      </Card>
      <T size={23} bold>
        Tarif seçimi
      </T>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10 }}
      >
        {fares.map((f, i) => (
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ checked: fare === f }}
            key={f}
            onPress={() => setFare(f)}
          >
            <Card
              color={fare === f ? C.ink : "white"}
              style={{ width: 164, minHeight: 146 }}
            >
              <T color={fare === f ? "white" : C.ink} size={20} bold>
                {f}
              </T>
              <T color={fare === f ? "white" : C.muted} size={13}>
                {
                  [
                    "10 kq əl yükü\nÖdənişli oturacaq",
                    "23 kq baqaj\nStandart oturacaq",
                    "Baqaj və oturacaq\nBiletin qaytarılması",
                  ][i]
                }
              </T>
              <T bold color={fare === f ? C.lime : C.ink}>
                {flight.price + fareFee(f)} ₼
              </T>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
      <Btn onPress={detailsNext}>
        {round && leg === 0 ? "Dönüş uçuşunu seç" : fare + " ilə davam et"}
      </Btn>
    </>
  );
}
