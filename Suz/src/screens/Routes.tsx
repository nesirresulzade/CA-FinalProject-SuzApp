import React from "react";
import { Pressable, View } from "react-native";
import { Header, Notice } from "../components/FlightUI";
import { Btn, C, Card, s, T, Tile } from "../components/ui";
import { cities, dateLabel, dayMonth } from "../model";
import type { Journey } from "../booking/useJourney";
import { routeFlights } from "../booking/data";

export function RouteSearch({
  back,
  round,
  origin,
  dest,
  date,
  returnDate,
  count,
  klass,
  openPick,
  startSearch,
  message,
}: Journey) {
  return (
    <>
      <Header back={back} title={round ? "Gediş-dönüş" : "Əks marşrut"} />
      <View style={{ marginTop: 24, gap: 14 }}>
        <View style={s.row}>
          <Tile
            label="Haradan"
            value={cities[origin] + " · " + origin}
            onPress={() => openPick("origin")}
          />
        </View>
        <View style={s.row}>
          <Tile
            label="Haraya"
            value={cities[dest] + " · " + dest}
            onPress={() => openPick("dest")}
          />
        </View>
        <View style={s.row}>
          <Tile
            label="Gediş tarixi"
            value={dateLabel(date)}
            onPress={() => openPick("date")}
          />
        </View>
        {round && (
          <View style={s.row}>
            <Tile
              label="Dönüş tarixi"
              value={dateLabel(returnDate)}
              onPress={() => openPick("return")}
            />
          </View>
        )}
        <View style={s.row}>
          <Tile
            label="Sərnişin və sinif"
            value={count + " böyük   ·   " + klass}
            onPress={() => openPick("party")}
          />
        </View>
      </View>
      <Notice message={message} />
      <View style={{ marginTop: 76 }}>
        <Btn onPress={startSearch}>Uçuşları axtar</Btn>
      </View>
    </>
  );
}

export function RouteSummary({
  back,
  round,
  origin,
  dest,
  date,
  returnDate,
  count,
  go,
}: Journey) {
  const segments = [{ from: origin, to: dest, day: date }];
  if (round) segments.push({ from: dest, to: origin, day: returnDate });
  const legs = segments.map((l) => ({
    ...l,
    flight: routeFlights(l.from, l.to, l.day)[0],
  }));
  const total = legs.reduce((sum, l) => sum + l.flight.price * count, 0);
  return (
    <>
      <Header back={back} title={origin + (round ? " ⇄ " : " → ") + dest} />
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Uçuşları göstər"
        style={{ marginTop: 26 }}
        onPress={() => go("results")}
      >
        <Card style={{ padding: 14, gap: 18 }}>
          {legs.map(({ from, to, day, flight }) => (
            <View key={from} style={{ gap: 10 }}>
              <T size={19} bold>
                {cities[from]} → {cities[to]}
              </T>
              <T color={C.muted} size={14}>
                {dayMonth(day)} · {flight.start} → {flight.end}
              </T>
            </View>
          ))}
          <View style={s.spread}>
            <T bold size={14}>
              Uçuşları seç →
            </T>
            <T bold size={20}>
              {total} ₼
            </T>
          </View>
        </Card>
      </Pressable>
      <View style={{ flex: 1 }} />
      <Btn secondary onPress={back}>
        Axtarışa qayıt
      </Btn>
    </>
  );
}
