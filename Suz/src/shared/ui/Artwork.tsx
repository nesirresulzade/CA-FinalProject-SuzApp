import React from "react";
import { StyleSheet, View } from "react-native";
import { SvgXml } from "react-native-svg";
import icons from "../../generated/icons";
import illustrations from "../../generated/illustrations";

export type IconName = keyof typeof icons;
export type Illustration = keyof typeof illustrations;

export function Icon({
  name,
  size = 24,
  width = size,
  height = size,
}: {
  name: IconName;
  size?: number;
  width?: number;
  height?: number;
}) {
  return (
    <View pointerEvents="none" accessible={false}>
      <SvgXml
        xml={icons[name].replace(/#[a-f0-9]{6}/gi, "#235bc9")}
        width={width}
        height={height}
      />
    </View>
  );
}
export function Artwork({
  name,
  fit = "none",
}: {
  name: Illustration;
  fit?: "none" | "xMidYMid slice" | "xMidYMid meet";
}) {
  return (
    <View
      pointerEvents="none"
      accessible={false}
      style={StyleSheet.absoluteFill}
    >
      <SvgXml
        xml={illustrations[name]}
        width="100%"
        height="100%"
        preserveAspectRatio={fit}
      />
    </View>
  );
}
