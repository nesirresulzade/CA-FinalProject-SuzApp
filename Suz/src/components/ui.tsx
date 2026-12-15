import icons from "../generated/icons";
import { Icon, type IconName } from "./Artwork";
import React from "react";
import {
  Pressable,
  Text,
  TextInput,
  View,
  StyleSheet,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { SvgXml } from "react-native-svg";
export const C = {
  ink: "#102f38",
  paper: "#f3f5ef",
  muted: "#526968",
  lime: "#b9f46d",
  pale: "#e0eedc",
  white: "#fff",
  line: "#d6e3de",
  blue: "#b2daec",
};
export function T({
  children,
  size = 15,
  bold = false,
  color = C.ink,
  center = false,
}: {
  children: React.ReactNode;
  size?: number;
  bold?: boolean;
  color?: string;
  center?: boolean;
}) {
  return (
    <Text
      style={{
        fontSize: size,
        color,
        flexShrink: 1,
        fontWeight: bold ? "700" : "400",
        textAlign: center ? "center" : "left",
      }}
    >
      {children}
    </Text>
  );
}
export function Btn({
  children,
  onPress,
  secondary = false,
  disabled = false,
  tone,
  icon,
}: {
  children: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
  tone?: string;
  icon?: IconName;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.btn,
        {
          backgroundColor: tone ?? (secondary ? "white" : C.lime),
          opacity: disabled ? 0.48 : pressed ? 0.8 : 1,
        },
      ]}
    >
      {icon && <Icon name={icon} size={20} />}
      <T bold center>
        {children}
      </T>
    </Pressable>
  );
}
export function Card({
  children,
  color = "white",
  style,
}: {
  children: React.ReactNode;
  color?: string;
  style?: ViewStyle;
}) {
  return (
    <View style={[s.card, { backgroundColor: color }, style]}>{children}</View>
  );
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={s.field}>
      <T size={11} color={C.muted}>
        {label}
      </T>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize="none"
        placeholderTextColor="#778b88"
        {...props}
        style={{
          fontSize: 16,
          fontWeight: "600",
          color: C.ink,
          padding: 0,
          minHeight: 28,
        }}
      />
    </View>
  );
}
export function Tile({
  label,
  value,
  icon,
  onPress,
}: {
  label: string;
  value: string;
  icon?: IconName;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[s.field, s.spread, { flex: 1 }]}
    >
      <View style={{ flex: 1, gap: 4 }}>
        <T size={11} color={C.muted}>
          {label}
        </T>
        <T bold>{value}</T>
      </View>
      {icon && <Icon name={icon} size={21} />}
    </Pressable>
  );
}
export function Tabs({
  values,
  value,
  onSelect,
}: {
  values: readonly string[];
  value: string;
  onSelect: (s: string) => void;
}) {
  return (
    <View style={[s.row, { flexWrap: "wrap" }]}>
      {values.map((v) => (
        <Pressable
          key={v}
          onPress={() => onSelect(v)}
          accessibilityRole="tab"
          accessibilityState={{ selected: v === value }}
          style={[s.chip, { backgroundColor: v === value ? C.pale : "white" }]}
        >
          <T size={13} bold={v === value}>
            {v}
          </T>
        </Pressable>
      ))}
    </View>
  );
}
export function Logo() {
  return <SvgXml xml={icons.wing} width={96} height={86} />;
}
const tabIcons = [icons.home, icons.tickets, icons.profile];
export function NavIcon({ index, active }: { index: number; active: boolean }) {
  return (
    <SvgXml
      xml={tabIcons[index]}
      width={24}
      height={24}
      fill={active ? C.pale : "none"}
    />
  );
}
export const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  spread: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  card: { borderRadius: 20, padding: 16, gap: 12 },
  btn: {
    flexDirection: "row",
    gap: 8,
    borderRadius: 14,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  field: {
    backgroundColor: "white",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 4,
    minHeight: 57,
  },
  chip: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 12 },
  back: {
    height: 40,
    width: 40,
    borderRadius: 20,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
  },
  page: { padding: 20, gap: 14, paddingBottom: 30 },
  panel: { padding: 16, borderRadius: 20, backgroundColor: "white", gap: 10 },
});
