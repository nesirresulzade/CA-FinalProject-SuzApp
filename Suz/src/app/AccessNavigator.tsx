import { StatusBar, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Splash, Onboarding } from "../features/auth/Welcome";
import { Auth } from "../features/auth/Auth";
import { useAuth } from "../features/auth/useAuth";
import type { Session } from "../features/auth/session";
import { C, Btn } from "../shared/ui/ui";
import { ActionBar } from "../shared/ui/ActionBar";
import { Reveal } from "../shared/ui/Motion";
export function AccessNavigator({
  initialPage,
  enter,
}: {
  initialPage: "splash" | "auth";
  enter: (session: Session) => void;
}) {
  const state = useAuth(initialPage, enter);
  const { page, slide, setSlide, go, busy, login, register, message } = state;
  let action;
  switch (page) {
    case "intro":
      action = (
        <Btn onPress={() => (slide === 2 ? go("auth") : setSlide(slide + 1))}>
          {slide === 2 ? "Başlayaq" : "Davam et"}
        </Btn>
      );
      break;
    case "auth":
      action = (
        <Btn disabled={busy} onPress={login}>
          {busy ? "Yoxlanılır…" : register ? "Qeydiyyatdan keç" : "Daxil ol"}
        </Btn>
      );
      break;
  }
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: page === "intro" ? C.white : C.dark }}
    >
      <StatusBar
        barStyle={page === "intro" ? "dark-content" : "light-content"}
      />
      <Reveal
        key={page}
        distance={5}
        style={{ flex: 1, backgroundColor: C.paper }}
      >
        {page === "splash" ? (
          <Splash {...state} />
        ) : (
          <ScrollView
            key={page + slide}
            style={{ flex: 1 }}
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets
            contentContainerStyle={{ flexGrow: 1 }}
          >
            {page === "intro" ? <Onboarding {...state} /> : <Auth {...state} />}
          </ScrollView>
        )}
      </Reveal>
      {action && (
        <Reveal key={page + "-action"} delay={80} distance={6}>
          <ActionBar message={message}>{action}</ActionBar>
        </Reveal>
      )}
    </SafeAreaView>
  );
}
