import Constants from "expo-constants";
import { Platform } from "react-native";

function apiOrigin() {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  // Use the same local server that delivered the Expo bundle to the phone.
  if (__DEV__ && Platform.OS !== "web") {
    const host =
      Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost;
    if (
      host &&
      /^(?:localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+):\d+$/.test(
        host,
      )
    )
      return "http://" + host + "/suz-api";
  }
  return Platform.OS === "android"
    ? "http://10.0.2.2:5001"
    : "http://localhost:5001";
}

export const base = apiOrigin() + "/api/v1";
