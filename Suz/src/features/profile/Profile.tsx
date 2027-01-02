import { ListSkeleton } from "../../shared/ui/Skeleton";
import { Sections } from "../../shared/ui/Motion";
import React from "react";
import { Pressable, View } from "react-native";
import { Glyph } from "../../shared/ui/Scenery";
import { Card, C, s, T, feedback } from "../../shared/ui/ui";
import { Header } from "../../shared/ui/FlightUI";
import type { Journey } from "../../app/useJourney";
import { activeTrip } from "../../api/trips/tickets";
import { dayMonth, cities } from "../../shared/model";

export function Profile({
  ready,
  regName,
  email,
  tickets,
  root,
  upcoming,
  openTicket,
  setTripTab,
}: Pick<
  Journey,
  | "ready"
  | "regName"
  | "email"
  | "tickets"
  | "root"
  | "upcoming"
  | "openTicket"
  | "setTripTab"
>) {
  if (!ready)
    return (
      <>
        <Header title="Profil" back={() => root("home")} />
        <ListSkeleton count={3} />
      </>
    );
  const active = tickets.filter(activeTrip).length;
  const passengers = Array.from(
    new Set([regName, ...tickets.map((t) => t.name)]),
  );
  return (
    <Sections>
      <Header title="Profil" back={() => root("home")} />
      <Card color={C.ink} style={{ gap: 6, padding: 20 }}>
        <T color={C.lime} size={13} bold>
          SƏRNİŞİN HESABI
        </T>
        <T size={24} bold color="white">
          {regName}
        </T>
        <T color="#dae8ff">{email}</T>
      </Card>
      <View style={s.row}>
        {["Aktiv uçuşlar", "Keçmiş uçuşlar"].map((label, i) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            style={{ flex: 1 }}
            onPress={() => {
              setTripTab(label);
              root("trips");
            }}
          >
            <Card style={{ gap: 4 }}>
              <T size={25} color={C.action} bold>
                {i ? tickets.length - active : active}
              </T>
              <T size={13}>{label} ›</T>
            </Card>
          </Pressable>
        ))}
      </View>
      {upcoming && (
        <Pressable
          accessibilityRole="button"
          onPress={() => openTicket(upcoming)}
        >
          <Card>
            <T color={C.muted} size={13}>
              Növbəti səfər · {dayMonth(upcoming.date)}
            </T>
            <T bold size={18}>
              {upcoming.from} → {upcoming.to} · {upcoming.time}
            </T>
            <T color={C.action} size={14}>
              Minik talonunu aç ›
            </T>
          </Card>
        </Pressable>
      )}
      <Card style={{ gap: 12 }}>
        <View style={s.row}>
          <Glyph name="user" />
          <T bold>Səfər sərnişinləri</T>
        </View>
        {passengers.map((name) => (
          <T key={name}>{name}</T>
        ))}
      </Card>
      <Card style={{ gap: 14 }}>
        {[
          ["Tətbiq dili", "Azərbaycan dili"],
          ["Valyuta", "AZN · ₼"],
          [
            "Ziyarət etdiyin şəhərlər",
            String(
              new Set(
                tickets
                  .filter((t) => !t.cancelled && !activeTrip(t))
                  .map((t) => t.to),
              ).size,
            ),
          ],
        ].map(([label, val]) => (
          <View key={label} style={s.spread}>
            <T size={13} color={C.muted}>
              {label}
            </T>
            <T bold size={14}>
              {val}
            </T>
          </View>
        ))}
      </Card>
    </Sections>
  );
}
export function Notifications({
  ready,
  back,
  upcoming,
  openTicket,
}: Pick<Journey, "ready" | "back" | "upcoming" | "openTicket">) {
  return (
    <Sections>
      <Header back={back} title={"Bildirişlər"} />
      {!ready ? (
        <ListSkeleton count={1} />
      ) : upcoming ? (
        <Pressable
          style={feedback}
          accessibilityRole="button"
          onPress={() => openTicket(upcoming)}
        >
          <Card style={{ minHeight: 100, gap: 16, marginTop: 18 }}>
            <Glyph name="bell" />
            <T bold size={19}>
              {upcoming.delayed ? "Uçuş gecikir" : "Minik talonunuz hazırdır"}
            </T>
            <T>
              {dayMonth(upcoming.date)} · Qapı {upcoming.gate} ·{" "}
              {cities[upcoming.from]} → {cities[upcoming.to]}
            </T>
          </Card>
        </Pressable>
      ) : (
        <T>Yeni bildiriş yoxdur.</T>
      )}
    </Sections>
  );
}
