import React from "react";
import { Pressable, View, useWindowDimensions } from "react-native";
import { Btn, C, Field, Logo, s, T } from "../components/ui";
import { Artwork } from "../components/Artwork";
import { Header, Notice } from "../components/FlightUI";
import type { Journey } from "../booking/useJourney";

export function Splash({ go }: Journey) {
  return (
    <View style={{ flex: 1, padding: 20, paddingBottom: 36 }}>
      <Artwork name="splash" />
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Logo />
        <T size={68} bold color="white">
          süz
        </T>
      </View>
      <Btn onPress={() => go("intro")}>Başla</Btn>
    </View>
  );
}
const intro = [
  {
    title: "Sürətli axtarış",
    art: "route",
    headline: "GYD → IST",
    caption: "BAKI   —   İSTANBUL",
    body: "Marşrutu və tarixi seç, uçuşları müqayisə et.",
  },
  {
    title: "Kabinə baxış",
    art: "window",
    headline: "12A",
    caption: "EKONOM / PƏNCƏRƏ",
    body: "Oturacağından görünən mənzərəni kəşf et.",
  },
  {
    title: "Rəqəmsal talon",
    art: "ticket",
    headline: "J2 075",
    caption: "MİNİK TALONU",
    body: "Minik talonunu səfər boyu yanında saxla.",
  },
] as const;
export function Onboarding({ slide, setSlide, go }: Journey) {
  const { width } = useWindowDimensions();
  const scale = Math.min(1, (width - 40) / 350);
  const item = intro[slide];
  return (
    <View style={{ flexGrow: 1, padding: 20, gap: 18, paddingBottom: 36 }}>
      <Pressable
        onPress={() => go("auth")}
        style={{ alignSelf: "flex-end", padding: 8 }}
        hitSlop={6}
      >
        <T>Keç</T>
      </Pressable>
      <View
        style={{
          aspectRatio: 350 / 344,
          width: "100%",
          borderRadius: 20,
          overflow: "hidden",
          backgroundColor: C.ink,
        }}
      >
        <Artwork name={item.art} />
        <View style={{ position: "absolute", top: "6%", left: "6%" }}>
          <T color={C.lime} bold size={12}>
            SÜZ / UÇUŞ
          </T>
        </View>
        <View style={{ position: "absolute", top: "36%", left: "5%" }}>
          <T color="white" bold size={(slide === 0 ? 43 : 60) * scale}>
            {item.headline}
          </T>
        </View>
        <View style={{ position: "absolute", top: "79%", left: "6%" }}>
          <T color={C.lime} bold size={13 * scale}>
            {item.caption}
          </T>
        </View>
      </View>
      <T bold size={31}>
        {item.title}
      </T>
      <T color={C.muted}>{item.body}</T>
      <View style={s.row}>
        {intro.map((v, i) => (
          <Pressable
            key={v.art}
            accessibilityRole="button"
            accessibilityLabel={v.title}
            accessibilityState={{ selected: i === slide }}
            onPress={() => setSlide(i)}
            style={{ paddingVertical: 14 }}
          >
            <View
              style={{
                width: 28,
                height: 4,
                borderRadius: 2,
                backgroundColor: i === slide ? C.ink : C.line,
              }}
            />
          </Pressable>
        ))}
      </View>
      <View style={{ flex: 1 }} />
      <Btn onPress={() => (slide === 2 ? go("auth") : setSlide(slide + 1))}>
        {slide === 2 ? "Başlayaq" : "Davam et"}
      </Btn>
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
  setDisplay,
  root,
  message,
  setMessage,
  back,
}: Journey) {
  return (
    <View style={{ flexGrow: 1 }}>
      <View style={{ padding: 20, gap: 12 }}>
        <Header
          title={register ? "Hesab yarat" : "Hesabına daxil ol"}
          brand
          back={() => (register ? setRegister(false) : back())}
        />
        <View
          style={{ gap: 12, marginTop: 22, minHeight: register ? 197 : 164 }}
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
            keyboardType="email-address"
            onChangeText={setEmail}
          />
          <Field
            label="Şifrə"
            placeholder="Ən azı 6 simvol"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          <Notice message={message} />
        </View>
        <Btn
          onPress={() => {
            if (
              !/^.+@.+\..+$/.test(email) ||
              password.length < 6 ||
              (register && !regName.trim())
            ) {
              setMessage("Məlumatları yoxla. Şifrə ən azı 6 simvol olmalıdır.");
              return;
            }
            if (!register) setRegName("");
            setDisplay(
              register ? regName.trim().split(" ")[0] : email.split("@")[0],
            );
            setPassword("");
            root("home");
          }}
        >
          {register ? "Qeydiyyatdan keç" : "Daxil ol"}
        </Btn>
        <Btn
          secondary
          onPress={() => {
            setDisplay("Aylin");
            setEmail("");
            setPassword("");
            root("home");
          }}
        >
          Demo hesabla daxil ol
        </Btn>
        <Pressable
          accessibilityRole="button"
          style={{ paddingVertical: 12 }}
          onPress={() => {
            setRegister(!register);
            setMessage("");
          }}
        >
          <T bold size={14}>
            {register ? "Hesabın var? Daxil ol" : "Qeydiyyatdan keç"}
          </T>
        </Pressable>
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ width: "100%", aspectRatio: 390 / 246 }}>
        <Artwork name="coast" />
      </View>
    </View>
  );
}
