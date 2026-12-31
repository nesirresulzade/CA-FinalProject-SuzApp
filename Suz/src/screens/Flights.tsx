import React from "react";
import { Pressable, View, ScrollView } from "react-native";
import { Card, C, s, T, Tabs } from "../components/ui";
import { FlightLine, Glyph } from "../components/Scenery";
import { feedback } from "../components/ui";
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
  openPick,
  legDate,
  directOnly,
  setDirectOnly,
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
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Tarixi dəyiş"
        onPress={() => openPick(leg ? "return" : "date")}
        style={[s.spread, { minHeight: 46 }]}
      >
        <T bold size={16}>
          {dateLabel(legDate)}
        </T>
        <T bold color={C.action} size={14}>
          Təqvimi aç ›
        </T>
      </Pressable>
      <View style={s.row}>
        {dates.map((d, i) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: i === 1 }}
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
            <Card
              style={{
                padding: 12,
                gap: 5,
                alignItems: "center",
                borderRadius: 16,
              }}
              color={i === 1 ? C.ink : "white"}
            >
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
        values={["Birbaşa uçuşlar", "Bütün uçuşlar"]}
        value={directOnly ? "Birbaşa uçuşlar" : "Bütün uçuşlar"}
        onSelect={(v) => setDirectOnly(v === "Birbaşa uçuşlar")}
      />
      <View style={s.spread}>
        <T color={C.muted} size={13}>
          {choices.length} uçuş
        </T>
        <View style={{ flexDirection: "row", gap: 14 }}>
          {["Ən ucuz", "Ən sürətli"].map((v) => (
            <Pressable
              key={v}
              accessibilityRole="button"
              accessibilityState={{ selected: v === sort }}
              onPress={() => setSort(v)}
              style={{
                justifyContent: "center",
                minHeight: 44,
                borderBottomWidth: 2,
                borderBottomColor: v === sort ? C.action : "transparent",
              }}
            >
              <T
                size={14}
                color={v === sort ? C.action : C.muted}
                bold={v === sort}
              >
                {v}
              </T>
            </Pressable>
          ))}
        </View>
      </View>

      {choices.map((f) => (
        <Pressable
          accessibilityRole="button"
          style={feedback}
          key={f.code}
          onPress={() => {
            setFlight(f);
            go("details");
          }}
        >
          <Card style={{ gap: 14 }}>
            <View style={s.row}>
              <View
                style={{
                  backgroundColor: (
                    { J2: "#0073b4", TK: "#bd283b", VF: "#c34a09" } as Record<
                      string,
                      string
                    >
                  )[f.code.split(" ")[0]],
                  width: 30,
                  height: 30,
                  borderRadius: 10,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <T color="white" size={12} bold>
                  {f.code.split(" ")[0]}
                </T>
              </View>
              <View style={{ flex: 1 }}>
                <T size={14} bold>
                  {f.airline}
                </T>
              </View>
              <T size={13} color={C.muted}>
                {f.code}
              </T>
            </View>
            <View style={[s.spread, { gap: 16 }]}>
              <View>
                <T size={25} bold>
                  {f.start}
                </T>
                <T size={13} color={C.muted}>
                  {here}
                </T>
              </View>
              <View style={{ flex: 1, gap: 1 }}>
                <T size={12} center color={C.muted}>
                  {Math.floor(f.duration / 60)}s{" "}
                  {String(f.duration % 60).padStart(2, "0")}d
                </T>
                <View style={{ height: 22 }}>
                  <FlightLine />
                </View>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <T size={25} bold>
                  {f.end}
                </T>
                <T size={13} color={C.muted}>
                  {there}
                </T>
              </View>
            </View>
            <View
              style={[
                s.spread,
                { paddingTop: 12, borderTopWidth: 1, borderColor: C.line },
              ]}
            >
              <T color={f.direct ? "#067361" : C.muted} size={14} bold>
                {stopLabel(f.direct)}
              </T>
              <View style={s.row}>
                <T size={20} color={C.action} bold>
                  {f.price} ₼
                </T>
                <Glyph name="arrow" size={16} />
              </View>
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
                {i ? "Beynəlxalq terminal" : "Terminal 1 · Airbus A320"}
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
        {fares.map((f, i) => (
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
    </>
  );
}
