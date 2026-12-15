import React from "react";
import { Pressable, View } from "react-native";
import { Artwork, Icon } from "./Artwork";
import { T, s, C } from "./ui";
import { cities } from "../model";
export function Header({
  back,
  title,
  brand = false,
}: {
  back: () => void;
  title: string;
  brand?: boolean;
}) {
  return (
    <View style={{ gap: 16 }}>
      <View style={s.spread}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Geri"
          style={s.back}
          hitSlop={5}
          onPress={back}
        >
          <Icon name="back" />
        </Pressable>
        {brand && <Icon name="brand" width={49} height={29} />}
      </View>
      <T size={29} bold>
        {title}
      </T>
    </View>
  );
}
export function Notice({ message }: { message: string }) {
  return message ? (
    <T size={13} color="#9A3025">
      {message}
    </T>
  ) : null;
}
export function RouteCard({
  from,
  to,
  info,
}: {
  from: string;
  to: string;
  info: string;
}) {
  return (
    <View
      style={{
        padding: 18,
        backgroundColor: C.ink,
        borderRadius: 20,
        overflow: "hidden",
        gap: 12,
      }}
    >
      <Artwork name="pass" />
      <View style={s.spread}>
        {[from, to].map((code, i) => (
          <React.Fragment key={code}>
            {i === 1 && (
              <View
                style={{ flex: 1, alignItems: "center", overflow: "hidden" }}
              >
                <Icon name="flight" width={90} height={34} />
              </View>
            )}
            <View style={{ gap: 4, flexShrink: 1 }}>
              <T size={12} bold color={C.lime}>
                {cities[code].toLocaleUpperCase("az")}
              </T>
              <T bold size={38} color="white">
                {code}
              </T>
            </View>
          </React.Fragment>
        ))}
      </View>
      <T color="white" size={13}>
        {info}
      </T>
    </View>
  );
}
