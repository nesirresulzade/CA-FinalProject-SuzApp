import React from "react";
import { View } from "react-native";
import { Btn, C } from "./ui";
import { Notice } from "./FlightUI";
import { validDate } from "../booking/data";
import { dateISO } from "../model";
import type { Journey } from "../booking/useJourney";
import { Download } from "../screens/Account";

export function Actions({
  page,
  slide,
  setSlide,
  go,
  register,
  login,
  busy,
  logout,
  root,
  current,
  startSearch,
  detailsNext,
  round,
  leg,
  fare,
  personIdx,
  people,
  count,
  setPersonIdx,
  setMessage,
  message,
  book,
  total,
}: Journey) {
  let action: React.ReactNode;
  switch (page) {
    case "intro":
      action = (
        <Btn onPress={() => (slide === 2 ? go("auth") : setSlide(slide + 1))}>
          {slide === 2 ? "Başlayaq" : "Davam et"}
        </Btn>
      );
      break;
    case "auth":
      action = (
        <Btn disabled={busy} onPress={login}>
          {busy ? "Yoxlanılır…" : register ? "Qeydiyyatdan keç" : "Daxil ol"}
        </Btn>
      );
      break;
    case "home":
    case "route":
      action = <Btn onPress={startSearch}>Uçuşları axtar</Btn>;
      break;
    case "routeSummary":
      action = <Btn onPress={() => go("results")}>Uçuşları seç</Btn>;
      break;
    case "details":
      action = (
        <Btn onPress={detailsNext}>
          {round && leg === 0 ? "Dönüş uçuşunu seç" : fare + " ilə davam et"}
        </Btn>
      );
      break;
    case "passenger":
      action = (
        <Btn
          onPress={() => {
            const p = people[personIdx];
            const birthday = p.dob.split(".").reverse().join("-");
            if (
              Object.values(p).some((v) => !v.trim()) ||
              !validDate(birthday) ||
              birthday > dateISO(0) ||
              !/^.+@.+\..+$/.test(p.email) ||
              p.phone.replace(/\D/g, "").length < 7
            ) {
              setMessage("Sərnişin məlumatlarını yoxlayın.");
              return;
            }
            setMessage("");
            if (personIdx + 1 < count) setPersonIdx(personIdx + 1);
            else go("pay");
          }}
        >
          {personIdx + 1 < count ? "Növbəti sərnişin" : "Ödənişə keç"}
        </Btn>
      );
      break;
    case "pay":
      action = (
        <Btn disabled={busy} onPress={book}>
          {busy ? "Saxlanılır…" : `Ödənişi təsdiqlə   ·   ${total} ₼`}
        </Btn>
      );
      break;
    case "profile":
      action = (
        <Btn secondary onPress={logout}>
          Hesabdan çıx
        </Btn>
      );
      break;
    case "pass":
      action = (
        <>
          <Download current={current} />
          <Btn secondary onPress={() => root("home")}>
            Ana səhifəyə qayıt
          </Btn>
        </>
      );
      break;
    default:
      return null;
  }
  return (
    <View
      style={{
        backgroundColor: C.white,
        borderTopColor: C.line,
        borderTopWidth: 1,
        paddingHorizontal: 18,
        paddingVertical: 10,
        gap: 8,
      }}
    >
      {!!message && <Notice message={message} />}
      {action}
    </View>
  );
}
