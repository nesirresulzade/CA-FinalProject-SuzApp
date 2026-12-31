import React from "react";
import { Pressable, View } from "react-native";
import { Glyph } from "../components/Scenery";
import { Btn, Card, C, s, T, Tabs, feedback } from "../components/ui";
import { Header, Notice, RouteCard } from "../components/FlightUI";
import type { Journey } from "../booking/useJourney";
import {
  dateISO,
  dateLabel,
  dayMonth,
  boardingTime,
  cities,
  stopLabel,
} from "../model";

import { PassQR, printPass } from "../tickets/pass";
function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ gap: 5, flexShrink: 1 }}>
      <T size={11} bold color={C.muted}>
        {label}
      </T>
      <T
        bold
        size={label === "OTURACAQ" ? 22 : 17}
        color={label === "OTURACAQ" ? C.action : C.ink}
      >
        {value}
      </T>
    </View>
  );
}
export function BoardingPass({ current }: Journey) {
  const boarding = boardingTime(current.time);
  return (
    <>
      <View style={[s.row, { paddingVertical: 8 }]}>
        <View style={[s.back, { backgroundColor: C.lime, borderWidth: 0 }]}>
          <Glyph name="check" color={C.ink} />
        </View>
        <T bold size={24}>
          Biletiniz hazırdır!
        </T>
      </View>
      <RouteCard
        from={current.from}
        to={current.to}
        info={[
          dateLabel(current.date),
          current.flight,
          stopLabel(current.direct),
        ].join("   ·   ")}
      />
      <Card
        style={{
          padding: 20,
          gap: 20,
          marginTop: -15,
          borderTopLeftRadius: 0,
          borderTopRightRadius: 0,
        }}
      >
        <View style={s.spread}>
          <Info label="SƏRNİŞİN" value={current.name} />
          <Info label="UÇUŞ" value={current.flight} />
        </View>
        <View style={s.spread}>
          <Info label="MİNİK SAATI" value={boarding} />
          <Info label="QAPI" value={current.gate ?? "B12"} />
          <Info label="OTURACAQ" value={current.seat} />
        </View>
        <View
          style={{
            alignItems: "center",
            paddingTop: 10,
            borderTopWidth: 1,
            borderStyle: "dashed",
            borderColor: C.line,
          }}
        >
          {[-1, 1].map((direction) => (
            <View
              key={direction}
              style={{
                position: "absolute",
                top: -11,
                width: 22,
                height: 22,
                borderRadius: 11,
                backgroundColor: C.paper,
                ...(direction < 0 ? { left: -31 } : { right: -31 }),
              }}
            />
          ))}
          <PassQR ticket={current} />
          <T color={C.muted} size={12}>
            {current.ref} · Uçuş {current.time}
          </T>
          <T color={C.muted} size={11} bold>
            MİNİK TALONU · SİMULYASİYA
          </T>
        </View>
      </Card>
    </>
  );
}
export function Download({ current }: Pick<Journey, "current">) {
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState("");
  async function save() {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      await printPass(current);
    } catch {
      setError("PDF açıla bilmədi. Yenidən cəhd edin.");
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <Btn secondary disabled={pending} onPress={save}>
        {pending ? "Hazırlanır…" : "PDF yüklə"}
      </Btn>
      <Notice message={error} />
    </>
  );
}
export function PastPass({ current, back }: Journey) {
  return (
    <>
      <Header title="Keçmiş minik talonu" back={back} />
      <RouteCard
        from={current.from}
        to={current.to}
        info={dateLabel(current.date)}
      />
      <Card
        style={{
          minHeight: 159,
          marginTop: 18,
          padding: 18,
          justifyContent: "space-evenly",
        }}
      >
        <T color={C.muted}>Uçuş başa çatıb · {current.flight}</T>
        <T bold>
          {current.name} · Oturacaq {current.seat}
        </T>
        <T>
          Minik {boardingTime(current.time)} / Qapı {current.gate ?? "B12"}
        </T>
      </Card>
    </>
  );
}
export function Trips({
  tickets,
  tripTab,
  setTripTab,
  openTicket,
  root,
}: Journey) {
  const active = tripTab === "Aktiv uçuşlar";
  const filtered = tickets.filter((t) => t.date >= dateISO(0) === active);
  return (
    <>
      <Header title="Biletlərim" back={() => root("home")} />
      <Tabs
        values={["Aktiv uçuşlar", "Keçmiş uçuşlar"]}
        value={tripTab}
        onSelect={setTripTab}
      />
      {filtered.map((t) => (
        <View key={t.ref} style={{ gap: 6 }}>
          <Pressable
            accessibilityRole="button"
            style={feedback}
            key={t.ref}
            onPress={() => openTicket(t)}
          >
            {active ? (
              <RouteCard
                from={t.from}
                to={t.to}
                info={[
                  dateLabel(t.date),
                  t.flight,
                  stopLabel(t.direct),
                  t.seat,
                ].join(" · ")}
              />
            ) : (
              <Card style={{ minHeight: 133, gap: 12 }}>
                <T bold size={28}>
                  {t.from} → {t.to}
                </T>
                <T color={C.muted}>
                  {dateLabel(t.date)} · {t.flight}
                </T>
              </Card>
            )}
            {filtered.length > 1 && (
              <View style={{ padding: 8 }}>
                <T color={C.muted} size={14}>
                  {t.name} · {t.seat}
                </T>
              </View>
            )}
          </Pressable>
          {active && <Download current={t} />}
        </View>
      ))}
      {!filtered.length && <T color={C.muted}>Bu bölmədə bilet yoxdur.</T>}
    </>
  );
}
export function Profile({
  regName,
  email,
  tickets,
  root,
  upcoming,
  openTicket,
  setTripTab,
}: Journey) {
  const active = tickets.filter((t) => t.date >= dateISO(0)).length;
  const passengers = Array.from(
    new Set([regName, ...tickets.map((t) => t.name)]),
  );
  return (
    <>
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
                tickets.filter((t) => t.date < dateISO(0)).map((t) => t.to),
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
    </>
  );
}
export function Notifications({ back, upcoming, openTicket }: Journey) {
  return (
    <>
      <Header back={back} title={"Bildirişlər"} />
      {upcoming ? (
        <Pressable
          style={feedback}
          accessibilityRole="button"
          onPress={() => openTicket(upcoming)}
        >
          <Card style={{ minHeight: 100, gap: 16, marginTop: 18 }}>
            <Glyph name="bell" />
            <T bold size={19}>
              Minik talonunuz hazırdır
            </T>
            <T>
              {dayMonth(upcoming.date)} · {cities[upcoming.from]} →{" "}
              {cities[upcoming.to]}
            </T>
          </Card>
        </Pressable>
      ) : (
        <T>Yeni bildiriş yoxdur.</T>
      )}
    </>
  );
}
