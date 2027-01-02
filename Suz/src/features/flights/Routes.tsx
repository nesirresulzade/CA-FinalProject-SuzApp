import { ListSkeleton } from "../../shared/ui/Skeleton";
import { Sections } from "../../shared/ui/Motion";
import React from "react";
import { Pressable, View } from "react-native";
import { RouteCard, Header } from "../../shared/ui/FlightUI";
import { C, Card, s, T, Tile } from "../../shared/ui/ui";
import { cities, dateLabel, dayMonth } from "../../shared/model";
import type { Journey } from "../../app/useJourney";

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
}: Pick<
  Journey,
  | "back"
  | "round"
  | "origin"
  | "dest"
  | "date"
  | "returnDate"
  | "count"
  | "klass"
  | "openPick"
>) {
  return (
    <Sections>
      <Header back={back} title={round ? "Gediş-dönüş" : "Əks marşrut"} />
      <RouteCard
        from={origin}
        to={dest}
        info={count + " sərnişin · " + klass}
      />
      <View style={{ gap: 10 }}>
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
    </Sections>
  );
}

export function RouteSummary({
  summaryPending,
  routeFlights,
  back,
  round,
  origin,
  dest,
  date,
  returnDate,
  count,
  go,
}: Pick<
  Journey,
  | "summaryPending"
  | "routeFlights"
  | "back"
  | "round"
  | "origin"
  | "dest"
  | "date"
  | "returnDate"
  | "count"
  | "go"
>) {
  const segments = [{ from: origin, to: dest, day: date }];
  if (round) segments.push({ from: dest, to: origin, day: returnDate });
  const legs = segments.map((l) => ({
    ...l,
    flight: routeFlights(l.from, l.to, l.day)[0],
  }));
  if (summaryPending)
    return (
      <Sections>
        <Header back={back} title="Marşrut" />
        <ListSkeleton count={segments.length} />
      </Sections>
    );
  if (legs.some((l) => !l.flight))
    return (
      <Sections>
        <Header back={back} title="Marşrut" />
        <T>Seçilmiş tarixlər üçün uçuş siyahısını yoxlayın.</T>
      </Sections>
    );
  const total = legs.reduce((sum, l) => sum + l.flight.price * count, 0);
  return (
    <Sections>
      <Header back={back} title={origin + (round ? " ⇄ " : " → ") + dest} />
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Uçuşları göstər"
        style={{ marginTop: 6 }}
        onPress={() => go("results")}
      >
        <View style={{ gap: 12 }}>
          {legs.map(({ from, to, day, flight }) => (
            <Card key={from} style={{ gap: 14 }}>
              <T color={C.action} bold size={13}>
                {flight.airline} · {flight.code}
              </T>
              <T size={19} bold>
                {cities[from]} → {cities[to]}
              </T>
              <T color={C.muted} size={14}>
                {dayMonth(day)} · {flight.start} → {flight.end}
              </T>
            </Card>
          ))}
          <View
            style={[
              s.spread,
              { backgroundColor: C.action, padding: 16, borderRadius: 15 },
            ]}
          >
            <T bold color="white" size={14}>
              Başlanğıc qiymət
            </T>
            <T bold color="white" size={20}>
              {total} ₼
            </T>
          </View>
        </View>
      </Pressable>
    </Sections>
  );
}
