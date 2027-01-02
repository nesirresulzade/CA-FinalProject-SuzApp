import { Reveal } from "../../shared/ui/Motion";
import { Panorama, FlightTrail, CabinWindow, FloatingPass } from "./FlightArt";
import React from "react";
import { Pressable, View, useWindowDimensions } from "react-native";
import { Btn, C, Card, s, T } from "../../shared/ui/ui";
import { Sky, Brand, City, FlightLine } from "../../shared/ui/Scenery";

import type { AuthState } from "./useAuth";

export function Splash({ go }: AuthState) {
  return (
    <View style={{ flex: 1, paddingHorizontal: 26, paddingVertical: 34 }}>
      <Panorama>
        <Sky dim />
      </Panorama>
      <Reveal style={{ flex: 1, alignItems: "center", paddingTop: "13%" }}>
        <Brand size={58} />
      </Reveal>
      <Reveal delay={130} style={{ gap: 24 }}>
        <T bold color="white" size={37}>
          Səfərin buradan başlayır.
        </T>
        <Btn tone={C.white} onPress={() => go("intro")}>
          Başla
        </Btn>
      </Reveal>
    </View>
  );
}
const intro = [
  {
    title: "Sürətli axtarış",
    art: "route",
    body: "Marşrutu və tarixi seç, uçuşları müqayisə et.",
  },
  {
    title: "Kabinə baxış",
    art: "window",
    body: "Oturacağından görünən mənzərəni kəşf et.",
  },
  {
    title: "Rəqəmsal talon",
    art: "ticket",
    body: "Minik talonunu səfər boyu yanında saxla.",
  },
] as const;
export function Onboarding({ slide, setSlide, go }: AuthState) {
  const { height } = useWindowDimensions();
  const item = intro[slide];
  return (
    <View
      style={{
        flexGrow: 1,
        padding: 21,
        gap: 15,
        backgroundColor: C.white,
        paddingBottom: 28,
      }}
    >
      <View style={s.spread}>
        <Brand light={false} />
        <Pressable
          accessibilityRole="button"
          onPress={() => go("auth")}
          style={{ padding: 12 }}
        >
          <T color={C.muted} bold>
            Keç
          </T>
        </Pressable>
      </View>
      <Reveal
        key={slide}
        style={{
          height: Math.min(460, Math.max(246, height * 0.46)),
          borderRadius: 28,
          overflow: "hidden",
          backgroundColor: C.dark,
          justifyContent: "flex-end",
        }}
      >
        {slide !== 1 && (
          <Panorama>{slide === 0 ? <City code="IST" /> : <Sky dim />}</Panorama>
        )}
        {slide === 0 ? (
          <Card style={{ margin: 14, gap: 6 }}>
            <View style={s.row}>
              <T size={29} bold>
                GYD
              </T>
              <FlightTrail />
              <T bold size={29}>
                IST
              </T>
            </View>
            <View style={s.spread}>
              <T color={C.muted}>Bakı</T>
              <T color={C.muted}>İstanbul</T>
            </View>
          </Card>
        ) : slide === 1 ? (
          <>
            <CabinWindow />
            <View style={{ padding: 18, gap: 2 }}>
              <T color="white" bold size={48}>
                12A
              </T>
              <T color="white" size={16}>
                Ekonom · Pəncərə kənarı
              </T>
            </View>
          </>
        ) : (
          <FloatingPass>
            <Card style={{ margin: 16, gap: 14, marginBottom: 22 }}>
              <View style={s.spread}>
                <Brand size={22} light={false} />
                <T bold>J2 075</T>
              </View>
              <View style={s.row}>
                <T bold size={31}>
                  GYD
                </T>
                <FlightLine />
                <T bold size={31}>
                  IST
                </T>
              </View>
              <View
                style={{
                  borderTopWidth: 1,
                  borderColor: C.line,
                  borderStyle: "dashed",
                  paddingTop: 18,
                }}
              >
                <View style={s.spread}>
                  {["Minik", "Qapı", "Oturacaq"].map((v, i) => (
                    <View key={v}>
                      <T size={13} color={C.muted}>
                        {v}
                      </T>
                      <T size={19} bold>
                        {["08:40", "B12", "12A"][i]}
                      </T>
                    </View>
                  ))}
                </View>
              </View>
            </Card>
          </FloatingPass>
        )}
      </Reveal>
      <Reveal
        key={item.title}
        delay={90}
        style={{ flexGrow: 1, justifyContent: "center", gap: 8 }}
      >
        <View style={s.row}>
          {intro.map((v, i) => (
            <Pressable
              key={v.art}
              accessibilityRole="button"
              accessibilityLabel={v.title}
              accessibilityState={{ selected: i === slide }}
              onPress={() => setSlide(i)}
              style={{ height: 44, width: 44, justifyContent: "center" }}
            >
              <View
                style={{
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: slide === i ? C.action : C.line,
                }}
              />
            </Pressable>
          ))}
        </View>
        <T bold size={32}>
          {item.title}
        </T>
        <T color={C.muted} size={17}>
          {item.body}
        </T>
      </Reveal>
    </View>
  );
}
