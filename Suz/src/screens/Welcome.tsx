import { passwordChecks } from "../booking/session";
import React from "react";
import { Pressable, View, useWindowDimensions } from "react-native";
import { Btn, C, Field, Card, s, T } from "../components/ui";
import { Sky, Brand, City, FlightLine } from "../components/Scenery";
import { Header } from "../components/FlightUI";
import type { Journey } from "../booking/useJourney";

export function Splash({ go }: Journey) {
  return (
    <View style={{ flex: 1, paddingHorizontal: 26, paddingVertical: 34 }}>
      <Sky dim />
      <View style={{ flex: 1, alignItems: "center", paddingTop: "13%" }}>
        <Brand size={58} />
      </View>
      <View style={{ gap: 24 }}>
        <T bold color="white" size={37}>
          Səfərin buradan başlayır.
        </T>
        <Btn tone={C.white} onPress={() => go("intro")}>
          Başla
        </Btn>
      </View>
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
export function Onboarding({ slide, setSlide, go }: Journey) {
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
      <View
        style={{
          height: Math.min(490, Math.max(260, height * 0.51)),
          borderRadius: 28,
          overflow: "hidden",
          backgroundColor: C.dark,
          justifyContent: "flex-end",
        }}
      >
        {slide === 0 ? <City code="IST" /> : <Sky dim />}
        {slide === 0 ? (
          <Card style={{ margin: 14, gap: 6 }}>
            <View style={s.row}>
              <T size={29} bold>
                GYD
              </T>
              <FlightLine />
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
          <View style={{ padding: 24, gap: 4 }}>
            <T color="white" bold size={48}>
              12A
            </T>
            <T color="white" size={16}>
              Ekonom · Pəncərə kənarı
            </T>
          </View>
        ) : (
          <Card style={{ margin: 20, gap: 22, marginBottom: 36 }}>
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
        )}
      </View>
      <View style={{ flexGrow: 1, justifyContent: "center", gap: 8 }}>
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
      </View>
    </View>
  );
}
export function Auth({
  register,
  setRegister,
  regName,
  setRegName,
  email,
  setEmail,
  password,
  setPassword,
  busy,

  setMessage,
  back,
}: Journey) {
  return (
    <View style={{ flexGrow: 1 }}>
      <View style={{ height: 146 }}>
        <Sky />
      </View>
      <View
        style={{
          padding: 22,
          gap: 14,
          marginTop: -26,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          backgroundColor: C.paper,
        }}
      >
        <Header
          title={register ? "Hesab yarat" : "Hesabına daxil ol"}
          back={back}
        />
        <View
          style={{ gap: 12, marginTop: 2, minHeight: register ? 197 : 164 }}
        >
          {register && (
            <Field
              label="Ad və soyad"
              value={regName}
              onChangeText={setRegName}
            />
          )}
          <Field
            label="E-poçt"
            placeholder="aylin@example.az"
            value={email}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            onChangeText={setEmail}
          />
          <Field
            label="Şifrə"
            placeholder={register ? "Ən azı 8 simvol" : "Şifrəni daxil et"}
            maxLength={256}
            autoCapitalize="none"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          {register ? (
            <View style={{ gap: 5 }}>
              {passwordChecks(password).map(([label, ok]) => (
                <T key={label} size={13} color={ok ? "#007358" : C.muted}>
                  {ok ? "✓  " : "○  "}
                  {label}
                </T>
              ))}
            </View>
          ) : (
            <T size={13} color={C.muted}>
              Yeni şifrə üçün ən azı 8 simvol, böyük və kiçik latın hərfi, rəqəm
              və xüsusi işarə (! @ # $ kimi) tələb olunur.
            </T>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          style={{ paddingVertical: 12 }}
          onPress={() => {
            if (busy) return;
            setPassword("");
            setRegister(!register);
            setMessage("");
          }}
        >
          <T center bold color={C.action} size={14}>
            {register ? "Hesabın var? Daxil ol" : "Qeydiyyatdan keç"}
          </T>
        </Pressable>
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ alignItems: "center", padding: 24 }}>
        <Brand light={false} size={22} />
      </View>
    </View>
  );
}
