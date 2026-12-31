import { useState } from "react";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AccessNavigator } from "./src/app/AccessNavigator";
import { JourneyNavigator } from "./src/app/JourneyNavigator";
import { signOut } from "./src/api/logout/logout";
import type { Session } from "./src/features/auth/session";
export default function App() {
  const [session, enter] = useState<Session | null>(null);
  const [initial, start] = useState<"splash" | "auth">("splash");
  function logout() {
    if (session) void signOut(session.accessToken).catch(() => {});
    start("auth");
    enter(null);
  }
  return (
    <SafeAreaProvider>
      <View
        style={{ flex: 1, backgroundColor: "#dde6f4", alignItems: "center" }}
      >
        <View
          style={{ flex: 1, width: "100%", maxWidth: 520, overflow: "hidden" }}
        >
          {session ? (
            <JourneyNavigator profile={session.profile} logout={logout} />
          ) : (
            <AccessNavigator initialPage={initial} enter={enter} />
          )}
        </View>
      </View>
    </SafeAreaProvider>
  );
}
