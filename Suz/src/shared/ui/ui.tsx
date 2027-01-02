import { ButtonSkeleton } from "./Skeleton";
import icons from "../../generated/icons";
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
  ink: "#102442",
  paper: "#f3f6fc",
  muted: "#536683",
  lime: "#82f2d6",
  pale: "#e6efff",
  white: "#fff",
  line: "#dbe4f1",
  blue: "#ffe0ae",
  action: "#1954d9",
  dark: "#092047",
  danger: "#ac342b",
  glass: "#071e43dc",
};
export const lift: ViewStyle = { boxShadow: "0 5px 18px rgba(19,50,102,0.07)" };
export const feedback = ({ pressed }: { pressed: boolean }) => ({
  opacity: pressed ? 0.7 : 1,
});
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
        fontSize: Math.max(size, 12),
        letterSpacing: size >= 24 ? -size * 0.037 : bold ? -0.2 : 0,
        lineHeight: Math.ceil(Math.max(size, 12) * (size >= 24 ? 1.17 : 1.34)),
        fontVariant: ["tabular-nums"],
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
  busy = false,
  disabled = false,
  tone,
  icon,
}: {
  children: string;
  onPress: () => void;
  secondary?: boolean;
  busy?: boolean;
  disabled?: boolean;
  tone?: string;
  icon?: IconName;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || busy, busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [
        s.btn,
        {
          backgroundColor:
            disabled || busy
              ? (tone ?? C.line)
              : (tone ?? (secondary ? C.white : C.action)),
          borderWidth: secondary ? 1 : 0,
          borderColor: C.line,
          opacity: pressed ? 0.8 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
      ]}
    >
      {busy ? (
        <ButtonSkeleton />
      ) : (
        <>
          {icon && <Icon name={icon} size={20} />}
          <T
            bold
            center
            color={
              disabled && !tone ? C.muted : secondary || tone ? C.ink : C.white
            }
          >
            {children}
          </T>
        </>
      )}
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
    <View
      style={[
        s.card,
        {
          backgroundColor: color,
          borderColor: color === "white" || color === C.white ? C.line : color,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const [focused, focus] = React.useState(false);
  return (
    <View style={[s.field, focused && { borderColor: C.action }]}>
      <T size={11} color={C.muted}>
        {label}
      </T>
      <TextInput
        accessibilityLabel={label}
        onFocus={() => focus(true)}
        onBlur={() => focus(false)}
        autoCapitalize="none"
        placeholderTextColor="#63758e"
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
      style={(p) => [s.field, s.spread, { flex: 1 }, feedback(p)]}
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
    <View
      style={[
        s.row,
        { backgroundColor: "#e6ecf6", padding: 4, borderRadius: 16, gap: 2 },
      ]}
    >
      {values.map((v) => (
        <Pressable
          key={v}
          onPress={() => onSelect(v)}
          accessibilityRole="tab"
          accessibilityState={{ selected: v === value }}
          style={(p) => [
            s.chip,
            {
              flexGrow: 1,
              flexShrink: 1,
              backgroundColor: v === value ? C.white : "transparent",
            },
            v === value && lift,
            feedback(p),
          ]}
        >
          <T
            size={13}
            center
            color={v === value ? C.action : C.muted}
            bold={v === value}
          >
            {v}
          </T>
        </Pressable>
      ))}
    </View>
  );
}
const tabIcons = [icons.home, icons.tickets, icons.profile];
export function NavIcon({ index, active }: { index: number; active: boolean }) {
  return (
    <SvgXml
      xml={tabIcons[index].replace("#102f38", active ? C.action : C.muted)}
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
  card: { borderWidth: 1, borderRadius: 21, padding: 17, gap: 12, ...lift },
  btn: {
    flexDirection: "row",
    gap: 8,
    borderRadius: 14,
    minHeight: 52,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  field: {
    backgroundColor: "white",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.line,
    paddingHorizontal: 14,
    paddingVertical: 9,
    gap: 4,
    minHeight: 57,
  },
  chip: {
    borderRadius: 12,
    paddingHorizontal: 5,
    minHeight: 44,
    justifyContent: "center",
  },
  back: {
    height: 44,
    width: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
  },
  page: { padding: 18, gap: 14, paddingBottom: 30 },
  panel: { padding: 16, borderRadius: 20, backgroundColor: "white", gap: 10 },
});
