import React from "react";
import {
  Modal,
  View,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Btn, Card, C, s, T } from "../../shared/ui/ui";
import { Glyph, City } from "../../shared/ui/Scenery";
import { airports } from "../../api/airports/catalog";
import { cities, dateISO } from "../../shared/model";
import { Calendar } from "./Calendar";
import type { Journey } from "../../app/useJourney";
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
  token,
  directOnly,
}: Pick<
  Journey,
  | "token"
  | "directOnly"
  | "picker"
  | "setPicker"
  | "origin"
  | "dest"
  | "setOrigin"
  | "setDest"
  | "count"
  | "klass"
  | "setCount"
  | "setKlass"
  | "dateDraft"
  | "setDateDraft"
  | "date"
  | "returnDate"
  | "setDate"
  | "setReturnDate"
  | "setMessage"
>) {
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
                    token={token}
                    count={count}
                    klass={klass}
                    direct={directOnly}
                    from={picker === "return" ? dest : origin}
                    to={picker === "return" ? origin : dest}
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
