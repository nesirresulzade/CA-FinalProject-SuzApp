import type { ReactNode } from "react";
import { View } from "react-native";
import { C } from "./ui";
import { Notice } from "./FlightUI";
export function ActionBar({
  message,
  children,
}: {
  message: string;
  children: ReactNode;
}) {
  return (
    <View
      style={{
        backgroundColor: C.white,
        borderTopColor: C.line,
        borderTopWidth: 1,
        paddingHorizontal: 18,
        paddingVertical: 10,
        gap: 8,
      }}
    >
      {!!message && <Notice message={message} />}
      {children}
    </View>
  );
}
