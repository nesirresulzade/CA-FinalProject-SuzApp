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
import { cities, dateISO } from "../model";
import { Calendar } from "./Calendar";
import type { Journey, Page } from "../booking/useJourney";
export function BottomTabs({ page, root }: Journey) {
  return (
    <View
      style={{
        flexDirection: "row",
        marginHorizontal: 16,
        marginVertical: 8,
        backgroundColor: "white",
        borderRadius: 23,
        padding: 4,
        borderWidth: 1,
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
          <View
            style={{
              width: 24,
              height: 3,
              borderRadius: 2,
              backgroundColor: page === p ? "#7aa946" : "transparent",
            }}
          />
          <NavIcon index={i} active={page === p} />
          <T size={12} bold={page === p}>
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
          backgroundColor: "#102f386b",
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
            <Card style={{ padding: 22, paddingBottom: 36 }}>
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
                  <T size={24}>×</T>
                </Pressable>
              </View>
              {["origin", "dest"].includes(picker) &&
                Object.keys(cities)
                  .filter((c) => c !== (picker === "origin" ? dest : origin))
                  .map((c) => (
                    <Btn
                      key={c}
                      secondary
                      onPress={() => {
                        (picker === "origin" ? setOrigin : setDest)(c);
                        setPicker("");
                      }}
                    >
                      {cities[c] + " · " + c}
                    </Btn>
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
                    value={dateDraft}
                    minimum={picker === "return" ? date : dateISO(0)}
                    onSelect={setDateDraft}
                  />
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
                </>
              )}
            </Card>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
