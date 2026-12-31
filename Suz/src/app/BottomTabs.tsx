import React from "react";
import { View, Pressable } from "react-native";
import { C, NavIcon, s, T } from "../shared/ui/ui";

import type { Journey, Page } from "./useJourney";
export function BottomTabs({ page, root }: Pick<Journey, "page" | "root">) {
  return (
    <View
      style={{
        flexDirection: "row",
        paddingHorizontal: 10,
        paddingTop: 5,
        paddingBottom: 6,
        backgroundColor: C.white,
        borderTopWidth: 1,
        borderColor: C.line,
      }}
    >
      {(["home", "trips", "profile"] as Page[]).map((p, i) => (
        <Pressable
          key={p}
          accessibilityRole="tab"
          accessibilityState={{ selected: page === p }}
          onPress={() => root(p)}
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            height: 57,
            gap: 3,
          }}
        >
          <NavIcon index={i} active={page === p} />
          <T
            size={12}
            color={page === p ? C.action : C.muted}
            bold={page === p}
          >
            {["Ana səhifə", "Biletlərim", "Profil"][i]}
          </T>
        </Pressable>
      ))}
    </View>
  );
}
