import { ActionBar } from "../shared/ui/ActionBar";
import React from "react";

import { Btn } from "../shared/ui/ui";

import type { Journey } from "./useJourney";
import { Download } from "../features/trips/Tickets";

export function Actions({
  token,
  page,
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
  go,
  nextPassenger,
  count,

  message,
  book,
  total,
}: Pick<
  Journey,
  | "token"
  | "page"
  | "busy"
  | "logout"
  | "root"
  | "current"
  | "startSearch"
  | "detailsNext"
  | "round"
  | "leg"
  | "fare"
  | "personIdx"
  | "go"
  | "nextPassenger"
  | "count"
  | "message"
  | "book"
  | "total"
>) {
  let action: React.ReactNode;
  switch (page) {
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
        <Btn disabled={busy} onPress={() => nextPassenger(() => go("pay"))}>
          {personIdx + 1 < count
            ? "Növbəti sərnişin"
            : busy
              ? "Yoxlanılır…"
              : "Yerləri bron et · " + total + " ₼"}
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
          {!current.cancelled && <Download token={token} current={current} />}
          <Btn secondary onPress={() => root("home")}>
            Ana səhifəyə qayıt
          </Btn>
        </>
      );
      break;
    default:
      return null;
  }
  return <ActionBar message={message}>{action}</ActionBar>;
}
