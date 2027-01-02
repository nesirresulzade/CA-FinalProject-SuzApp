import { Bone } from "../../shared/ui/Skeleton";
import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { C, s, T } from "../../shared/ui/ui";
import { months, dateLabel } from "../../shared/model";

import { useSchedule, minPrice } from "../../api/flights/flights";
type CalendarProps = {
  value: string;
  minimum: string;
  token: string;
  count: number;
  klass: string;
  direct: boolean;
  from: string;
  to: string;
  onSelect: (iso: string) => void;
};
const firstOfMonth = (date: string) => date.slice(0, 8) + "01";
export function Calendar({
  value,
  minimum,
  onSelect,
  token,
  count,
  klass,
  direct,
  from,
  to,
}: CalendarProps) {
  const [month, setMonth] = useState(() => firstOfMonth(value));
  const result = useSchedule(token, from, month, klass, count, direct, 31, to);
  const price = (d: string) =>
    minPrice((result?.list ?? []).filter((f) => f.date === d));
  const first = new Date(month + "T12:00:00Z");
  const year = first.getUTCFullYear(),
    index = first.getUTCMonth();
  const offset = (first.getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(year, index + 1, 0)).getUTCDate();
  const canGoBack = month > firstOfMonth(minimum);
  function move(by: number) {
    setMonth(
      new Date(Date.UTC(year, index + by, 1)).toISOString().slice(0, 10),
    );
  }
  return (
    <View style={{ gap: 8 }}>
      <View style={s.spread}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Əvvəlki ay"
          disabled={!canGoBack}
          style={[
            s.back,
            { justifyContent: "center", opacity: canGoBack ? 1 : 0.22 },
          ]}
          onPress={() => move(-1)}
        >
          <T size={24}>‹</T>
        </Pressable>
        <T size={17} bold>
          {months[index][0].toUpperCase() + months[index].slice(1)} {year}
        </T>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Növbəti ay"
          style={s.back}
          onPress={() => move(1)}
        >
          <T size={24}>›</T>
        </Pressable>
      </View>
      {result?.failed && (
        <T size={13} color={C.muted}>
          Qiymətlər alınmadı. Tarixi seçə bilərsiniz.
        </T>
      )}
      <View style={{ flexDirection: "row" }}>
        {["B.e.", "Ç.a.", "Ç.", "C.a.", "C.", "Ş.", "B."].map((label) => (
          <View key={label} style={{ flex: 1 }}>
            <T center size={12} color={C.muted}>
              {label}
            </T>
          </View>
        ))}
      </View>
      {Array.from({ length: Math.ceil((length + offset) / 7) }, (_, row) => (
        <View key={row} style={{ flexDirection: "row" }}>
          {Array.from({ length: 7 }, (_, col) => {
            const d = row * 7 + col - offset + 1;
            if (d < 1 || d > length)
              return <View key={col} style={{ flex: 1 }} />;
            const iso = month.slice(0, 8) + String(d).padStart(2, "0");
            const selected = value === iso,
              disabled = iso < minimum;
            return (
              <Pressable
                key={col}
                accessibilityRole="button"
                accessibilityState={{ selected, disabled }}
                accessibilityLabel={
                  dateLabel(iso) +
                  (disabled || !price(iso) ? "" : ", " + price(iso) + " manat")
                }
                disabled={disabled}
                onPress={() => onSelect(iso)}
                style={({ pressed }) => ({
                  flex: 1,
                  minHeight: 45,
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: disabled ? 0.28 : 1,
                  backgroundColor: selected
                    ? C.action
                    : pressed
                      ? C.pale
                      : C.white,
                })}
              >
                <T bold={selected} color={selected ? C.white : C.ink}>
                  {d}
                </T>
                {!disabled && !result ? (
                  <Bone height={9} width="62%" />
                ) : (
                  !disabled &&
                  price(iso) != null && (
                    <T size={12} color={selected ? C.white : C.muted}>
                      {price(iso)}₼
                    </T>
                  )
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
