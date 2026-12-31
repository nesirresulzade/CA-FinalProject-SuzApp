import React from "react";
import { Pressable, View } from "react-native";
import { Brand, FlightLine } from "./Scenery";
import { Icon } from "./Artwork";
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
    <View style={[s.row, { gap: 12, minHeight: 54 }]}>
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
      </View>
      <View style={{ flex: 1 }}>
        <T size={23} bold>
          {title}
        </T>
      </View>
      {brand && <Brand light={false} size={19} />}
    </View>
  );
}
export function Notice({ message }: { message: string }) {
  return message ? (
    <View
      accessibilityRole="alert"
      style={{ padding: 12, borderRadius: 12, backgroundColor: "#ffebe6" }}
    >
      <T size={14} color={C.danger}>
        {message}
      </T>
    </View>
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
      <View
        style={{
          position: "absolute",
          right: -60,
          top: -110,
          width: 250,
          height: 250,
          borderRadius: 130,
          borderColor: "#203e67",
          borderWidth: 34,
        }}
      />
      <View style={s.spread}>
        {[from, to].map((code, i) => (
          <React.Fragment key={code}>
            {i === 1 && <FlightLine color={C.lime} />}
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
