import React from "react";
import { Image, View, StyleSheet } from "react-native";
import Svg, {
  Path,
  Defs,
  LinearGradient,
  Rect,
  Stop,
  Circle,
} from "react-native-svg";
import { T, C, s } from "./ui";
export function Sky({ dim = false }: { dim?: boolean }) {
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { overflow: "hidden", backgroundColor: C.dark },
      ]}
    >
      <Image
        source={require("../../../assets/horizon.jpg")}
        resizeMode="cover"
        style={{ width: "100%", height: "100%" }}
      />
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <LinearGradient id="shade" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0" stopColor="#041e48" stopOpacity={0.77} />
            <Stop offset=".62" stopColor="#0a2452" stopOpacity={0.04} />
            <Stop
              offset="1"
              stopColor="#041731"
              stopOpacity={dim ? 0.94 : 0.14}
            />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#shade)" />
      </Svg>
    </View>
  );
}
export function City({ code }: { code: string }) {
  const i = ["IST", "TBS", "ESB", "GYD"].indexOf(code);
  if (i < 0) return <Sky />;
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { overflow: "hidden", backgroundColor: C.pale },
      ]}
    >
      <Image
        source={require("../../../assets/destinations.jpg")}
        resizeMode="stretch"
        style={{
          position: "absolute",
          width: "202%",
          height: "202%",
          left: i % 2 ? "-101%" : "-1%",
          top: i >= 2 ? "-101%" : "-1%",
        }}
      />
    </View>
  );
}
export function Brand({
  light = true,
  size = 25,
}: {
  light?: boolean;
  size?: number;
}) {
  return (
    <View style={[s.row, { gap: 4 }]}>
      <Svg width={size * 1.34} height={size} viewBox="6 12 86 62">
        <Path
          d="M8 48L36 24C42 19 48 17 55 17H90L68 33H49C45 33 41 34 38 36L14 52L8 48Z"
          fill={light ? C.white : C.action}
        />
        <Path
          d="M17 62L48 39H67L38 63C33 67 28 69 22 69H13L17 62Z"
          fill={light ? C.lime : "#06a99d"}
        />
      </Svg>
      <T bold color={light ? C.white : C.ink} size={size}>
        süz
      </T>
    </View>
  );
}
const paths = {
  search: "M16 16l5 5 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0",
  swap: "M3 8h17l-4-4M21 16H4l4 4",
  plane: "M2 10l7 .5 7-8 2 1-4 7 6 .5q4 1 0 2l-6 .5 4 7-2 1-7-8-7 .5 1-2z",
  bell: "M4 17h16l-2-3V9a6 6 0 0 0-12 0v5z M10 20q2 2 4 0",
  arrow: "M9 5l7 7-7 7",
  close: "M6 6l12 12M18 6L6 18",
  check: "M4 12l5 5 11-11",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  globe:
    "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2",
  ticket: "M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4zM15 8v1m0 3v1m0 3v1",
};
export function Glyph({
  name,
  color = C.action,
  size = 21,
}: {
  name: keyof typeof paths;
  color?: string;
  size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path
        d={paths[name]}
        stroke={color}
        strokeWidth={name === "plane" ? 1 : 1.8}
        fill={name === "plane" ? color : "none"}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
export function FlightLine({ color = C.action }: { color?: string }) {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Svg width="100%" height={10} style={{ position: "absolute" }}>
        <Path
          d="M5 5h500"
          stroke={color}
          strokeDasharray="3 4"
          opacity={0.55}
        />
        <Circle cx="4" cy="5" r="3" fill={color} />
        <Circle cx="96%" cy="5" r="3" fill={color} />
      </Svg>
      <Glyph name="plane" size={24} color={color} />
    </View>
  );
}
