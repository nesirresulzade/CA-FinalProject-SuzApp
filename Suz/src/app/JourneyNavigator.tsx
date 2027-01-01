import { Actions } from "./Actions";
import React from "react";
import { Animated, ScrollView, StatusBar, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { C, s } from "../shared/ui/ui";
import { useJourney } from "./useJourney";
import { SearchPicker } from "../features/flights/SearchPicker";
import { BottomTabs } from "./BottomTabs";
import { Home } from "../features/flights/Home";
import { Details } from "../features/flights/Details";
import { Results } from "../features/flights/Flights";
import { Payment } from "../features/checkout/Payment";
import { Passenger } from "../features/checkout/Checkout";
import { BoardingPass, PastPass, Trips } from "../features/trips/Tickets";
import { SeatSelection } from "../features/cabin/SeatSelection";
import CabinScreen from "../features/cabin/CabinScreen";
import { seatFee } from "../shared/model";
import { RouteSearch, RouteSummary } from "../features/flights/Routes";
import { Profile, Notifications } from "../features/profile/Profile";
import { usePageFade } from "./usePageFade";
import type { Profile as Identity } from "../api/profile/getProfile";
const screens: Record<
  Exclude<ReturnType<typeof useJourney>["page"], "map" | "cabin">,
  React.ComponentType<ReturnType<typeof useJourney>>
> = {
  route: RouteSearch,
  routeSummary: RouteSummary,
  pastPass: PastPass,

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
export function JourneyNavigator({
  token,
  profile,
  logout,
}: {
  token: string;
  profile: Identity;
  logout: () => void;
}) {
  const journey = useJourney(profile, logout, token);
  const { page, seat, setSeat, blocked, back, pickSeat } = journey;
  const fade = usePageFade(page);
  const homeNav = ["home", "trips", "profile"].includes(page);
  if (page === "cabin")
    return (
      <CabinScreen
        seat={seat}
        setSeat={setSeat}
        unavailable={blocked}
        price={seatFee(seat, journey.seatFare)}
        back={back}
        confirm={pickSeat}
      />
    );
  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: page === "home" ? C.dark : C.paper,
      }}
    >
      <StatusBar
        barStyle={
          ["splash", "auth", "home"].includes(page)
            ? "light-content"
            : "dark-content"
        }
      />
      <Animated.View
        style={{ flex: 1, opacity: fade, backgroundColor: C.paper }}
      >
        {page === "map" ? (
          <SeatSelection {...journey} />
        ) : (
          <ScrollView
            style={{ flex: 1 }}
            key={page + (page === "passenger" ? journey.personIdx : "")}
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets
            contentContainerStyle={[
              s.page,
              { flexGrow: 1 },
              page === "home" && {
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
      <Actions {...journey} />
      {homeNav && <BottomTabs {...journey} />}
      {journey.picker !== "" && <SearchPicker {...journey} />}
    </SafeAreaView>
  );
}
