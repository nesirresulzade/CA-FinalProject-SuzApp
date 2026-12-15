import React from "react";
import { Pressable, View, ScrollView } from "react-native";
import { Btn, Card, C, s, T, Tile } from "../components/ui";
import { Artwork, Icon, type Illustration } from "../components/Artwork";
import { Notice } from "../components/FlightUI";
import type { Journey } from "../booking/useJourney";
import { cities, dateLabel } from "../model";
import { destinationPrice } from "../booking/data";

const destinationArt: Record<string, Illustration> = {
  IST: "istanbul",
  TBS: "tbilisi",
  ESB: "ankara",
  GYD: "baku",
};
export function Home({
  display,
  go,
  round,
  setRound,
  origin,
  dest,
  setOrigin,
  setDest,
  date,
  returnDate,
  openPick,
  count,
  klass,
  startSearch,
  message,
  upcoming,
  openTicket,
  exploreCabin,
}: Journey) {
  return (
    <View style={{ paddingBottom: 12 }}>
      <View
        style={{
          minHeight: 110,
          justifyContent: "center",
          paddingHorizontal: 20,
          paddingTop: 12,
        }}
      >
        <View
          style={{
            position: "absolute",
            top: -30,
            bottom: 0,
            left: 0,
            right: 0,
          }}
        >
          <Artwork name="header" />
        </View>
        <View style={s.spread}>
          <View style={{ flexShrink: 1, gap: 10 }}>
            <T bold size={11} color={C.muted}>
              SÜZ / SƏRNİŞİN
            </T>
            <T bold size={30}>
              Salam, {display}
            </T>
          </View>
          <Pressable
            accessibilityLabel="Bildirişlər"
            accessibilityRole="button"
            onPress={() => go("notifications")}
          >
            <Icon name="bell" size={46} />
          </Pressable>
        </View>
      </View>
      <View style={{ paddingHorizontal: 20, gap: 14 }}>
        <Card color={C.ink} style={{ padding: 12, gap: 12 }}>
          <View style={s.row}>
            {["Tək yön", "Gediş-dönüş"].map((v, i) => (
              <Pressable
                key={v}
                onPress={() => setRound(!!i)}
                accessibilityRole="tab"
                accessibilityState={{ selected: round === !!i }}
                style={{ padding: 6 }}
              >
                <T
                  bold={round === !!i}
                  color={round === !!i ? C.lime : "white"}
                >
                  {v}
                </T>
              </Pressable>
            ))}
          </View>
          <View style={s.row}>
            <Tile
              label="Haradan"
              value={cities[origin] + " · " + origin}
              onPress={() => openPick("origin")}
            />
            <Pressable
              accessibilityLabel="Marşrutu dəyiş"
              hitSlop={8}
              onPress={() => {
                setOrigin(dest);
                setDest(origin);
              }}
            >
              <Icon name="swap" size={22} />
            </Pressable>
            <Tile
              label="Haraya"
              value={cities[dest] + " · " + dest}
              onPress={() => openPick("dest")}
            />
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
          <Btn onPress={startSearch}>Uçuşları axtar</Btn>
        </Card>
        <Notice message={message} />
        {upcoming && (
          <Pressable
            accessibilityRole="button"
            onPress={() => openTicket(upcoming)}
            style={{
              backgroundColor: "#DCEEDC",
              borderRadius: 18,
              minHeight: 74,
              paddingLeft: 14,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <View style={{ flex: 1, gap: 7 }}>
              <T bold size={11} color={C.muted}>
                YAXINLAŞAN UÇUŞ
              </T>
              <T bold>
                {upcoming.from} → {upcoming.to} · Minik talonu ↗
              </T>
            </View>
            <View style={{ width: 80, height: 74 }}>
              <Artwork name="stub" />
            </View>
          </Pressable>
        )}
        <T bold size={21}>
          Populyar istiqamətlər
        </T>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 10 }}
        >
          {Object.keys(cities)
            .filter((code) => code !== origin)
            .map((code) => (
              <Pressable
                accessibilityRole="button"
                key={code}
                onPress={() => setDest(code)}
                style={{
                  backgroundColor: code === "TBS" ? C.pale : C.ink,
                  width: 150,
                  height: 90,
                  padding: 12,
                  borderRadius: 13,
                  justifyContent: "space-between",
                  overflow: "hidden",
                }}
              >
                <Artwork name={destinationArt[code]} />
                <T bold size={19} color={code === "TBS" ? C.ink : "white"}>
                  {cities[code]}
                </T>
                <T size={13} color={code === "TBS" ? C.ink : C.lime}>
                  {destinationPrice(code)} ₼-dən
                </T>
              </Pressable>
            ))}
        </ScrollView>
        <Pressable
          accessibilityRole="button"
          style={[s.row, { justifyContent: "center", minHeight: 44 }]}
          onPress={exploreCabin}
        >
          <Icon name="cube" size={19} />
          <T bold size={14}>
            3D kabini kəşf et
          </T>
        </Pressable>
      </View>
    </View>
  );
}
