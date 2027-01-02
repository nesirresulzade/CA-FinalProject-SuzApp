import {
  Animated,
  View,
  type DimensionValue,
  type ViewStyle,
} from "react-native";
import type { ReactNode } from "react";
import { useMotion } from "./Motion";

function Pulse({
  children,
  style,
}: {
  children: ReactNode;
  style?: ViewStyle;
}) {
  const value = useMotion(1450, true);
  return (
    <Animated.View
      pointerEvents="none"
      accessible
      accessibilityState={{ busy: true }}
      accessibilityLabel="Məlumat gözlənilir"
      style={[
        style,
        {
          opacity: value.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: [0.48, 1, 0.48],
          }),
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
export function Bone({
  height = 14,
  width = "100%",
  radius = 8,
  color = "#d5e0ef",
}: {
  height?: number;
  width?: DimensionValue;
  radius?: number;
  color?: string;
}) {
  return (
    <View
      style={{ height, width, borderRadius: radius, backgroundColor: color }}
    />
  );
}
export function ButtonSkeleton() {
  return (
    <Pulse>
      <Bone width={114} height={14} color="#a0b4d2" />
    </Pulse>
  );
}
export function ListSkeleton({ count = 2 }: { count?: number }) {
  return (
    <Pulse style={{ gap: 14 }}>
      {Array.from({ length: count }, (_, i) => (
        <View
          key={i}
          style={{
            borderRadius: 20,
            padding: 18,
            gap: 18,
            backgroundColor: "#fff",
          }}
        >
          <Bone width="39%" />
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <Bone width="25%" height={28} />
            <Bone width="25%" height={28} />
          </View>
          <Bone width="70%" height={11} />
        </View>
      ))}
    </Pulse>
  );
}
export function HomeSkeleton() {
  return (
    <View style={{ flex: 1, backgroundColor: "#f3f6fc", overflow: "hidden" }}>
      <Pulse>
        <View
          style={{
            backgroundColor: "#193862",
            height: 240,
            paddingHorizontal: 24,
            paddingTop: 63,
            gap: 16,
          }}
        >
          <Bone width={84} height={20} color="#6783a6" />
          <Bone width={172} height={26} color="#6783a6" />
        </View>
        <View
          style={{
            marginHorizontal: 16,
            marginTop: -60,
            borderRadius: 24,
            backgroundColor: "white",
            gap: 20,
            padding: 18,
          }}
        >
          <Bone height={46} radius={14} />
          <Bone height={74} />
          <Bone height={58} />
          <Bone height={58} />
        </View>
      </Pulse>
      <View style={{ padding: 16 }}>
        <ListSkeleton count={1} />
      </View>
    </View>
  );
}
export function DestinationSkeleton() {
  return (
    <Pulse style={{ flexDirection: "row", gap: 12, overflow: "hidden" }}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={{ gap: 8 }}>
          <Bone width={147} height={147} radius={19} />
          <Bone width={95} />
          <Bone width={62} height={11} />
        </View>
      ))}
    </Pulse>
  );
}
export function SeatsSkeleton() {
  return (
    <Pulse
      style={{ flex: 1, alignItems: "center", gap: 12, overflow: "hidden" }}
    >
      <Bone width="75%" height={18} />
      <View
        style={{
          width: "94%",
          backgroundColor: "white",
          borderRadius: 90,
          paddingVertical: 62,
          alignItems: "center",
          gap: 10,
        }}
      >
        {Array.from({ length: 14 }, (_, i) => (
          <View
            key={i}
            style={{
              flexDirection: "row",
              width: "84%",
              justifyContent: "space-between",
            }}
          >
            {[0, 1].map((side) => (
              <View
                key={side}
                style={{
                  width: "43%",
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                {[0, 1, 2].map((j) => (
                  <Bone key={j} height={23} width="28%" radius={6} />
                ))}
              </View>
            ))}
          </View>
        ))}
      </View>
    </Pulse>
  );
}
export function CabinSkeleton() {
  return (
    <Pulse
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around",
        overflow: "hidden",
      }}
    >
      <Bone height={145} width="32%" radius={64} color="#375679" />
      <View style={{ width: "52%", gap: 8 }}>
        <Bone height={54} radius={18} color="#466582" />
        <Bone height={131} radius={23} color="#375679" />
      </View>
    </Pulse>
  );
}
