import { MotionProvider } from "./src/shared/ui/Motion";
import { CatalogGate } from "./src/app/CatalogGate";
import { request } from "./src/api/core/client";
import type { LoginResponse } from "./src/api/login/login";
import { useState, useEffect } from "react";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AccessNavigator } from "./src/app/AccessNavigator";
import { JourneyNavigator } from "./src/app/JourneyNavigator";
import { signOut } from "./src/api/logout/logout";
import type { Session } from "./src/features/auth/session";
export default function App() {
  const [session, enter] = useState<Session | null>(null);
  const [initial, start] = useState<"splash" | "auth">("splash");
  useEffect(() => {
    if (!session) return;
    let live = true;
    const timer = setTimeout(
      () => {
        request<LoginResponse>("/mobile/auth/refresh", {
          refreshToken: session.refreshToken,
        })
          .then((next) => {
            if (live) enter({ ...session, ...next });
          })
          .catch(() => {
            if (live) {
              start("auth");
              enter(null);
            }
          });
      },
      Math.max(1000, (session.expiresIn - 60) * 1000),
    );
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [session]);
  function logout() {
    if (session) void signOut(session.accessToken).catch(() => {});
    start("auth");
    enter(null);
  }
  return (
    <SafeAreaProvider>
      <MotionProvider>
        <View
          style={{ flex: 1, backgroundColor: "#dde6f4", alignItems: "center" }}
        >
          <View
            style={{
              flex: 1,
              width: "100%",
              maxWidth: 520,
              overflow: "hidden",
            }}
          >
            {session ? (
              <CatalogGate>
                <JourneyNavigator
                  token={session.accessToken}
                  profile={session.profile}
                  logout={logout}
                />
              </CatalogGate>
            ) : (
              <AccessNavigator initialPage={initial} enter={enter} />
            )}
          </View>
        </View>
      </MotionProvider>
    </SafeAreaProvider>
  );
}
