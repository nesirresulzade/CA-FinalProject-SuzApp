import React, { useEffect, useRef } from "react";
import { Animated, Platform, ScrollView, StatusBar, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { C, s } from "./src/components/ui";
import { useJourney } from "./src/booking/useJourney";
import { BottomTabs, SearchPicker } from "./src/components/Navigation";
import { Splash, Onboarding, Auth } from "./src/screens/Welcome";
import { Home } from "./src/screens/Home";
import { Results, Details } from "./src/screens/Flights";
import { Passenger, Payment } from "./src/screens/Checkout";
import {
  BoardingPass,
  PastPass,
  SavePass,
  Trips,
  Profile,
  Notifications,
} from "./src/screens/Account";
import { SeatSelection } from "./src/screens/SeatSelection";
import CabinScreen from "./src/cabin/CabinScreen";
import { seatFee } from "./src/model";
import { RouteSearch, RouteSummary } from "./src/screens/Routes";
const screens = {
  route: RouteSearch,
  routeSummary: RouteSummary,
  pastPass: PastPass,
  pdf: SavePass,
  intro: Onboarding,
  auth: Auth,
  home: Home,
  results: Results,
  details: Details,
  passenger: Passenger,
  pay: Payment,
  pass: BoardingPass,
  trips: Trips,
  profile: Profile,
  notifications: Notifications,
};
function AppBody() {
  const journey = useJourney();
  const { page, slide, seat, setSeat, blocked, back, pickSeat, fare } = journey;
  const fade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    fade.setValue(0.65);
    Animated.timing(fade, {
      toValue: 1,
      duration: 190,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  }, [page, slide]);
  const homeNav = ["home", "trips", "profile"].includes(page);
  if (page === "cabin")
    return (
      <CabinScreen
        seat={seat}
        setSeat={setSeat}
        unavailable={blocked}
        price={seatFee(seat, fare)}
        back={back}
        confirm={pickSeat}
      />
    );
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: page === "splash" ? C.ink : C.paper }}
    >
      <StatusBar
        barStyle={page === "splash" ? "light-content" : "dark-content"}
      />
      <Animated.View style={{ flex: 1, opacity: fade }}>
        {page === "splash" ? (
          <Splash {...journey} />
        ) : page === "map" ? (
          <SeatSelection {...journey} />
        ) : (
          <ScrollView
            key={page + (page === "passenger" ? journey.personIdx : "")}
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets
            contentContainerStyle={[
              s.page,
              { flexGrow: 1 },
              (page === "home" || page === "auth" || page === "intro") && {
                padding: 0,
                paddingBottom: 0,
                gap: 0,
              },
            ]}
          >
            {React.createElement(screens[page], journey)}
          </ScrollView>
        )}
      </Animated.View>
      {homeNav && <BottomTabs {...journey} />}
      {journey.picker !== "" && <SearchPicker {...journey} />}
    </SafeAreaView>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <View
        style={{ flex: 1, backgroundColor: "#e1e9e4", alignItems: "center" }}
      >
        <View
          style={{ flex: 1, width: "100%", maxWidth: 520, overflow: "hidden" }}
        >
          <AppBody />
        </View>
      </View>
    </SafeAreaProvider>
  );
}
