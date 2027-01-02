import { DestinationSkeleton, ListSkeleton } from "../../shared/ui/Skeleton";
import { Reveal, Sections } from "../../shared/ui/Motion";
import React from "react";
import { Pressable, View, ScrollView } from "react-native";
import { Card, C, s, T, Tile, feedback, Tabs } from "../../shared/ui/ui";
import { Icon } from "../../shared/ui/Artwork";
import { Sky, Brand, Glyph, City } from "../../shared/ui/Scenery";

import type { Journey } from "../../app/useJourney";
import { cities, dateLabel, dayMonth } from "../../shared/model";

export function Home({
  display,
  go,
  round,
  setRound,
  origin,
  dest,
  openRoute,
  setDest,
  date,
  returnDate,
  openPick,
  count,
  klass,

  upcoming,
  openTicket,
  exploreCabin,
  ready,
  destinationsPending,
  searchStatus,
  destinationPrice,
}: Pick<
  Journey,
  | "ready"
  | "destinationsPending"
  | "searchStatus"
  | "destinationPrice"
  | "display"
  | "go"
  | "round"
  | "setRound"
  | "origin"
  | "dest"
  | "openRoute"
  | "setDest"
  | "date"
  | "returnDate"
  | "openPick"
  | "count"
  | "klass"
  | "upcoming"
  | "openTicket"
  | "exploreCabin"
>) {
  const destinations = Object.keys(cities).filter(
    (c) => c !== origin && destinationPrice(c) != null,
  );
  return (
    <View style={{ paddingBottom: 18 }}>
      <Reveal
        distance={-8}
        style={{ height: 258, paddingHorizontal: 20, paddingTop: 10 }}
      >
        <Sky />
        <View style={s.spread}>
          <View style={{ flex: 1, alignItems: "flex-start", gap: 3 }}>
            <Brand size={23} />
            <T bold size={24} color="white">
              Salam, {display}
            </T>
          </View>
          <Pressable
            accessibilityLabel="Bildirişlər"
            accessibilityRole="button"
            onPress={() => go("notifications")}
            style={(p) => [s.back, feedback(p)]}
          >
            <Glyph name="bell" color={C.ink} />
            {!!upcoming && (
              <View
                style={{
                  backgroundColor: "#f17846",
                  width: 9,
                  height: 9,
                  borderRadius: 5,
                  position: "absolute",
                  top: 9,
                  right: 10,
                  borderWidth: 1,
                  borderColor: "white",
                }}
              />
            )}
          </Pressable>
        </View>
      </Reveal>
      <View style={{ marginTop: -66, paddingHorizontal: 16, gap: 15 }}>
        <Sections>
          <Card
            style={{
              padding: 14,
              gap: 10,
              borderColor: "white",
              borderRadius: 24,
            }}
          >
            <Tabs
              values={["Tək yön", "Gediş-dönüş"]}
              value={round ? "Gediş-dönüş" : "Tək yön"}
              onSelect={(v) =>
                v === "Gediş-dönüş" ? openRoute("round") : setRound(false)
              }
            />
            <View style={[s.row, { paddingHorizontal: 6, paddingVertical: 2 }]}>
              {[origin, dest].map((code, i) => (
                <React.Fragment key={i}>
                  {i === 1 && (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Marşrutu dəyiş"
                      onPress={() => openRoute("reverse")}
                      style={(p) => [
                        s.back,
                        { backgroundColor: C.pale, borderWidth: 0 },
                        feedback(p),
                      ]}
                    >
                      <Glyph name="swap" />
                    </Pressable>
                  )}
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => openPick(i === 0 ? "origin" : "dest")}
                    style={(p) => [
                      { flex: 1, alignItems: i ? "flex-end" : "flex-start" },
                      feedback(p),
                    ]}
                  >
                    <T size={12} color={C.muted}>
                      {i ? "Haraya" : "Haradan"}
                    </T>
                    <T size={31} bold>
                      {code}
                    </T>
                    <T size={14} color={C.muted}>
                      {cities[code]}
                    </T>
                  </Pressable>
                </React.Fragment>
              ))}
            </View>
            <View style={s.row}>
              <Tile
                label="Uçuş tarixi"
                icon={round ? undefined : "calendar"}
                value={dateLabel(date)}
                onPress={() => openPick("date")}
              />
              {round && (
                <Tile
                  label="Dönüş tarixi"
                  value={dateLabel(returnDate)}
                  onPress={() => openPick("return")}
                />
              )}
            </View>
            <View style={s.row}>
              <Tile
                label="Sərnişin"
                icon="person"
                value={count + " böyük"}
                onPress={() => openPick("count")}
              />
              <Tile
                label="Sinif"
                icon="down"
                value={klass}
                onPress={() => openPick("class")}
              />
            </View>
          </Card>

          {!ready ? (
            <ListSkeleton count={1} />
          ) : (
            upcoming && (
              <Pressable
                accessibilityRole="button"
                onPress={() => openTicket(upcoming)}
                style={(p) => [
                  s.row,
                  {
                    backgroundColor: C.dark,
                    paddingHorizontal: 15,
                    borderRadius: 19,
                    gap: 13,
                  },
                  feedback(p),
                ]}
              >
                <Glyph name="plane" color={C.lime} size={26} />
                <View style={{ flex: 1, gap: 4, paddingVertical: 15 }}>
                  <T color="white" bold size={17}>
                    {upcoming.from} → {upcoming.to}
                  </T>
                  <T size={12} color="#c5d7f7">
                    {dayMonth(upcoming.date)} · {upcoming.time} ·{" "}
                    {upcoming.seat}
                  </T>
                </View>
                <View
                  style={{
                    height: 46,
                    borderRightColor: "#6881a4",
                    borderRightWidth: 1,
                    borderStyle: "dashed",
                  }}
                />
                <View style={{ alignItems: "center", gap: 4 }}>
                  <Glyph name="ticket" color={C.lime} />
                  <T size={12} bold color="white">
                    Minik talonu
                  </T>
                </View>
              </Pressable>
            )
          )}
          <T bold size={21}>
            Seçilən tarixdə uçuşlar
          </T>
          {destinationsPending ? (
            <DestinationSkeleton />
          ) : destinations.length === 0 ? (
            <T color={C.muted}>{searchStatus}</T>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12 }}
            >
              {destinations.map((code) => (
                <Pressable
                  accessibilityRole="button"
                  key={code}
                  onPress={() => setDest(code)}
                  style={(p) => [{ width: 147, gap: 4 }, feedback(p)]}
                >
                  <View
                    style={{
                      width: 147,
                      height: 147,
                      borderRadius: 19,
                      overflow: "hidden",
                    }}
                  >
                    <City code={code} />
                  </View>
                  <T bold size={16}>
                    {cities[code]}
                  </T>
                  <T size={14} color={C.action}>
                    {destinationPrice(code)} ₼-dən
                  </T>
                </Pressable>
              ))}
            </ScrollView>
          )}
          <Pressable
            accessibilityRole="button"
            style={(p) => [
              s.row,
              {
                minHeight: 62,
                backgroundColor: C.pale,
                padding: 15,
                borderRadius: 16,
              },
              feedback(p),
            ]}
            onPress={exploreCabin}
          >
            <Icon name="cube" size={24} />
            <View style={{ flex: 1 }}>
              <T bold>3D kabini kəşf et</T>
            </View>
            <Glyph name="arrow" />
          </Pressable>
        </Sections>
      </View>
    </View>
  );
}
