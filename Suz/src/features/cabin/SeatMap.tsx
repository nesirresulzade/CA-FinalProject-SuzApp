import React, { useEffect, useState, useRef } from "react";
import {
  type AccessibilityProps,
  Platform,
  ScrollView,
  View,
  Pressable,
  useWindowDimensions,
  type ScrollViewInstance,
} from "react-native";
import Svg, { Path, Rect, G, Text as Label } from "react-native-svg";
import { ROWS, seats, type Seat } from "../../shared/model";
import { C, T } from "../../shared/ui/ui";
type SeatInteraction = AccessibilityProps & {
  tabIndex?: number;
  onKeyDown?: React.KeyboardEventHandler;
};
const xs = [75, 102, 129, 190, 217, 244];
const rowY = (r: number) =>
  88 + (r - 1) * 32 + (r > 2 ? 24 : 0) + (r >= 10 ? 12 : 0);
const end = rowY(24) + 155;
export default function SeatMap({
  reserved,
  selected,
  initialRow,
  onSelect,
}: {
  reserved: string[];
  selected: Seat | null;
  initialRow: number;
  onSelect: (s: Seat) => void;
}) {
  const { width } = useWindowDimensions();
  const [zoom, setZoom] = useState(true);
  const [height, setHeight] = useState(320);
  const scroll = useRef<ScrollViewInstance>(null);
  const scale = zoom
    ? Math.min(width - 40, 430) / 234
    : Math.min((height - 4) / end, (width - 40) / 340);
  useEffect(() => {
    if (zoom)
      scroll.current?.scrollTo({
        y: Math.max(0, rowY(initialRow) * scale - height / 2),
        animated: false,
      });
  }, [reserved.length, zoom, scale, height]);
  return (
    <View style={{ flex: 1, gap: 9 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 11 }}>
        {[
          ["Boş", "#56EAC1"],
          ["Seçilmiş", "#1748E7"],
          ["× Bron", "#FF867B"],
          ["Əlavə ayaq yeri", "#FFC34C"],
        ].map(([label, col]) => (
          <View
            key={label}
            style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
          >
            <View
              style={{
                width: 12,
                height: 12,
                borderRadius: 3,
                backgroundColor: col,
              }}
            />
            <T size={11}>{label}</T>
          </View>
        ))}
      </View>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <T color={C.muted} size={12}>
          1–24-cü sıralar
        </T>
        <Pressable
          accessibilityRole="button"
          style={{ minHeight: 40, justifyContent: "center" }}
          hitSlop={4}
          onPress={() => setZoom(!zoom)}
        >
          <T bold size={13}>
            {zoom ? "↙  Bütün təyyarə" : "↗  Sıraları böyüt"}
          </T>
        </Pressable>
      </View>
      <ScrollView
        ref={scroll}
        onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
        style={{
          backgroundColor: "#e4ebf6",
          borderRadius: 20,
          overflow: "hidden",
        }}
        contentContainerStyle={{ alignItems: "center", overflow: "hidden" }}
      >
        <Svg
          width={340 * scale}
          height={end * scale}
          viewBox={"0 0 340 " + end}
        >
          <Path
            d={
              "M73 341 4 430 4 462 76 427 M267 341 336 430 336 462 264 427 M134 " +
              (end - 107) +
              " 63 " +
              (end - 45) +
              " 61 " +
              (end - 33) +
              " 151 " +
              (end - 66) +
              " M206 " +
              (end - 107) +
              " 277 " +
              (end - 45) +
              " 279 " +
              (end - 33) +
              " 189 " +
              (end - 66)
            }
            fill="#c2d0e4"
            stroke="#94a8c2"
          />
          <Path
            d={
              "M170 6Q67 22 66 83V" +
              (end - 143) +
              "Q65 " +
              (end - 112) +
              " 118 " +
              (end - 82) +
              "Q140 " +
              (end - 63) +
              " 166 " +
              (end - 12) +
              "Q170 " +
              end +
              " 174 " +
              (end - 12) +
              "Q200 " +
              (end - 63) +
              " 222 " +
              (end - 82) +
              "Q275 " +
              (end - 112) +
              " 274 " +
              (end - 143) +
              "V83Q273 22 170 6Z"
            }
            fill="#ffffff"
            stroke="#8ca1c0"
            strokeWidth={2}
          />
          <Path
            d="M135 41Q170 16 205 41L200 49Q170 32 140 49Z"
            fill="#213c6e"
          />
          <Label
            x={170}
            y={66}
            textAnchor="middle"
            fontSize={11}
            fill={C.muted}
          >
            BİZNES
          </Label>
          <Label
            x={170}
            y={rowY(3) - 6}
            textAnchor="middle"
            fontSize={11}
            fill={C.muted}
          >
            EKONOM
          </Label>
          {ROWS.map((r) => (
            <G key={r}>
              <Label
                x={170}
                y={rowY(r) + 16}
                fill={C.muted}
                textAnchor="middle"
                fontSize={11}
              >
                {r}
              </Label>
              {[69, 268].map((x) => (
                <Rect
                  key={x}
                  x={x}
                  y={rowY(r) + 5}
                  width={3}
                  height={11}
                  rx={1.5}
                  fill={r === 10 ? "#e09d4f" : "#7798c5"}
                />
              ))}
            </G>
          ))}
          {seats.map((seat, i) => {
            const occupied = seat.busy || reserved.includes(seat.id);
            const x = xs[i % 6],
              y = rowY(seat.row);
            return (
              <G<SeatInteraction>
                key={seat.id}
                accessible
                {...(Platform.OS === "web"
                  ? {
                      tabIndex: 0,
                      onKeyDown: (event: React.KeyboardEvent) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          onSelect(seat);
                        }
                      },
                    }
                  : {
                      accessibilityRole: "button" as const,
                      accessibilityState: {
                        selected: seat.id === selected?.id,
                      },
                      accessibilityHint:
                        seat.busy || reserved.includes(seat.id)
                          ? "Bron edilib"
                          : seat.extra
                            ? "Əlavə ayaq yeri"
                            : "Boş",
                    })}
                accessibilityLabel={"Oturacaq " + seat.id}
                onPress={() => onSelect(seat)}
              >
                <Rect
                  x={x - 1}
                  y={y - 2}
                  width={26}
                  height={31}
                  fill="transparent"
                />
                <Rect
                  x={x}
                  y={y}
                  width={23}
                  height={25}
                  rx={6}
                  stroke={seat.id === selected?.id ? C.ink : "transparent"}
                  strokeWidth={2}
                  fill={
                    seat.id === selected?.id && !occupied
                      ? "#1748E7"
                      : seat.busy || reserved.includes(seat.id)
                        ? "#FF867B"
                        : seat.extra
                          ? "#FFC34C"
                          : "#56EAC1"
                  }
                />
                <Path
                  d={"M" + (x + 4) + " " + (y + 20) + "h15"}
                  stroke={occupied ? "#AD211A" : "#386683"}
                />
                <Label
                  x={x + 11.5}
                  y={y + 15}
                  textAnchor="middle"
                  fontFamily="Arial"
                  fontWeight="bold"
                  fontSize={11}
                  fill={!occupied && seat.id === selected?.id ? "white" : C.ink}
                >
                  {occupied ? "×" : seat.letter}
                </Label>
              </G>
            );
          })}
        </Svg>
      </ScrollView>
    </View>
  );
}
