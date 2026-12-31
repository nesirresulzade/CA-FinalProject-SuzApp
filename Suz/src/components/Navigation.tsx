import { routePrice } from "../booking/data";
import React from "react";
import {
  Modal,
  View,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Btn, Card, C, NavIcon, s, T } from "./ui";
import { Glyph, City } from "./Scenery";
import { airports } from "../booking/data";
import { cities, dateISO } from "../model";
import { Calendar } from "./Calendar";
import type { Journey, Page } from "../booking/useJourney";
export function BottomTabs({ page, root }: Journey) {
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
export function SearchPicker({
  picker,
  setPicker,
  origin,
  dest,
  setOrigin,
  setDest,
  count,
  klass,
  setCount,
  setKlass,
  dateDraft,
  setDateDraft,
  date,
  returnDate,
  setDate,
  setReturnDate,
  setMessage,
}: Journey) {
  return (
    <Modal
      visible={!!picker}
      transparent
      animationType="slide"
      onRequestClose={() => setPicker("")}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "#04173d77",
          justifyContent: "flex-end",
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{
            maxHeight: "95%",
            width: "100%",
            alignSelf: "center",
            maxWidth: 520,
          }}
        >
          <ScrollView keyboardShouldPersistTaps="handled">
            <Card
              style={{
                padding: 21,
                paddingBottom: ["date", "return"].includes(picker) ? 10 : 36,
                borderRadius: 26,
                borderBottomLeftRadius: 0,
                borderBottomRightRadius: 0,
              }}
            >
              <View
                style={{
                  alignSelf: "center",
                  width: 42,
                  height: 4,
                  borderRadius: 3,
                  backgroundColor: C.line,
                }}
              />
              <View style={s.spread}>
                <T size={22} bold>
                  {picker
                    ? {
                        origin: "Haradan",
                        dest: "Haraya",
                        date: "Uçuş tarixi",
                        return: "Dönüş tarixi",
                        party: "Sərnişin və sinif",
                        count: "Sərnişin sayı",
                        class: "Sinif",
                      }[picker]
                    : ""}
                </T>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Bağla"
                  hitSlop={10}
                  onPress={() => setPicker("")}
                >
                  <View style={s.back}>
                    <Glyph name="close" color={C.ink} />
                  </View>
                </Pressable>
              </View>
              {["origin", "dest"].includes(picker) &&
                Object.keys(cities)
                  .filter((c) => c !== (picker === "origin" ? dest : origin))
                  .map((c) => (
                    <Pressable
                      accessibilityRole="button"
                      key={c}
                      style={({ pressed }) => [
                        s.row,
                        {
                          gap: 14,
                          paddingVertical: 10,
                          opacity: pressed ? 0.6 : 1,
                        },
                      ]}
                      onPress={() => {
                        (picker === "origin" ? setOrigin : setDest)(c);
                        setPicker("");
                      }}
                    >
                      <View
                        style={{
                          width: 56,
                          height: 56,
                          borderRadius: 15,
                          overflow: "hidden",
                        }}
                      >
                        <City code={c} />
                      </View>
                      <View style={{ flex: 1, gap: 4 }}>
                        <T size={17} bold>
                          {cities[c]}
                        </T>
                        <T color={C.muted} size={13}>
                          {airports[c]}
                        </T>
                      </View>
                      <T bold color={C.action}>
                        {c}
                      </T>
                      {(picker === "origin" ? origin : dest) === c && (
                        <Glyph name="check" />
                      )}
                    </Pressable>
                  ))}
              {picker === "party" && (
                <>
                  <T color={C.muted}>Böyük sərnişinlər</T>
                  <View style={s.row}>
                    {[1, 2, 3, 4].map((n) => (
                      <View key={n} style={{ flex: 1 }}>
                        <Btn
                          tone={n === count ? C.lime : C.paper}
                          onPress={() => setCount(n)}
                        >
                          {String(n)}
                        </Btn>
                      </View>
                    ))}
                  </View>
                  <T color={C.muted}>Sinif</T>
                  <View style={s.row}>
                    {["Ekonom", "Biznes"].map((k) => (
                      <View key={k} style={{ flex: 1 }}>
                        <Btn
                          tone={k === klass ? C.lime : C.paper}
                          onPress={() => setKlass(k)}
                        >
                          {k}
                        </Btn>
                      </View>
                    ))}
                  </View>
                  <Btn onPress={() => setPicker("")}>Hazırdır</Btn>
                </>
              )}
              {picker === "count" &&
                [1, 2, 3, 4].map((n) => (
                  <Btn
                    secondary
                    key={n}
                    onPress={() => {
                      setCount(n);
                      setPicker("");
                    }}
                  >
                    {n + " böyük"}
                  </Btn>
                ))}
              {picker === "class" &&
                ["Ekonom", "Biznes"].map((k) => (
                  <Btn
                    secondary
                    key={k}
                    onPress={() => {
                      setKlass(k);
                      setPicker("");
                    }}
                  >
                    {k}
                  </Btn>
                ))}
              {["date", "return"].includes(picker) && (
                <>
                  <Calendar
                    price={(day) =>
                      picker === "return"
                        ? routePrice(dest, origin, day)
                        : routePrice(origin, dest, day)
                    }
                    value={dateDraft}
                    minimum={picker === "return" ? date : dateISO(0)}
                    onSelect={setDateDraft}
                  />
                </>
              )}
            </Card>
          </ScrollView>
          {["date", "return"].includes(picker) && (
            <View
              style={{
                backgroundColor: C.white,
                paddingHorizontal: 22,
                paddingBottom: 32,
                paddingTop: 8,
              }}
            >
              {" "}
              <Btn
                onPress={() => {
                  if (picker === "return") setReturnDate(dateDraft);
                  else {
                    setDate(dateDraft);
                    if (returnDate < dateDraft) setReturnDate(dateDraft);
                  }
                  setMessage("");
                  setPicker("");
                }}
              >
                Tarixi seç
              </Btn>
            </View>
          )}
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
