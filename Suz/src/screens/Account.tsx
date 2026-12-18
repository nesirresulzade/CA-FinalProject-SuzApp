import React from "react";
import { Pressable, View } from "react-native";
import { Btn, Card, C, s, T } from "../components/ui";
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
import { demoPerson } from "../booking/data";

import { PassQR, printPass } from "../tickets/pass";
function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ gap: 5, flexShrink: 1 }}>
      <T size={11} bold color={C.muted}>
        {label}
      </T>
      <T bold size={17}>
        {value}
      </T>
    </View>
  );
}
export function BoardingPass({ current, go, root }: Journey) {
  const boarding = boardingTime(current.time);
  return (
    <>
      <T color={C.muted} size={12} bold>
        ✓ TƏSDİQLƏNDİ
      </T>
      <T bold size={32}>
        Biletiniz hazırdır!
      </T>
      <RouteCard
        from={current.from}
        to={current.to}
        info={[
          dateLabel(current.date),
          current.flight,
          stopLabel(current.direct),
        ].join("   ·   ")}
      />
      <Card style={{ padding: 20, gap: 20 }}>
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
            DEMO MİNİK TALONU
          </T>
        </View>
      </Card>
      <Btn onPress={() => go("pdf")}>PDF yüklə</Btn>
      <Btn secondary onPress={() => root("home")}>
        Ana səhifəyə qayıt
      </Btn>
    </>
  );
}
export function SavePass({ back, current }: Journey) {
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
      <Header title="PDF yüklə" back={back} />
      <Card style={{ padding: 14, marginTop: 22 }}>
        <T size={20} bold>
          Minik talonunu saxla
        </T>
        <T color={C.muted}>
          {current.from} → {current.to} · {current.flight} · {current.seat}
        </T>
        <T>
          {current.name} · {dateLabel(current.date)}
        </T>
        <Btn disabled={pending} onPress={save}>
          {pending ? "Hazırlanır…" : "PDF kimi saxla"}
        </Btn>
      </Card>
      <Notice message={error} />
      <Btn secondary onPress={back}>
        Minik talonuna qayıt
      </Btn>
    </>
  );
}
export function PastPass({ current, back }: Journey) {
  return (
    <>
      <Header title="Keçmiş minik talonu" back={back} />
      <Card
        style={{
          minHeight: 223,
          marginTop: 18,
          padding: 18,
          justifyContent: "space-evenly",
        }}
      >
        <T bold size={34}>
          {current.from} → {current.to}
        </T>
        <T color={C.muted}>
          {dateLabel(current.date)} · {current.flight}
        </T>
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
      <View style={[s.row, { marginVertical: 12 }]}>
        {["Aktiv uçuşlar", "Keçmiş uçuşlar"].map((tab) => (
          <View key={tab} style={{ flex: 1 }}>
            <Btn
              tone={tripTab === tab ? C.lime : C.white}
              onPress={() => setTripTab(tab)}
            >
              {tab}
            </Btn>
          </View>
        ))}
      </View>
      {filtered.map((t) => (
        <Pressable
          accessibilityRole="button"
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
            <Card style={{ minHeight: 133, gap: 22 }}>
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
      ))}
      {!filtered.length && <T color={C.muted}>Bu bölmədə bilet yoxdur.</T>}
    </>
  );
}
export function Profile({
  display,
  regName,
  email,
  tickets,
  setEmail,
  setPassword,
  root,
  setRegister,
  setRegName,
}: Journey) {
  return (
    <>
      <Header title="Profil" back={() => root("home")} />
      <Card
        color={C.ink}
        style={{
          minHeight: 128,
          justifyContent: "center",
          gap: 18,
          marginVertical: 14,
        }}
      >
        <T size={25} bold color="white">
          {!email
            ? demoPerson.name + " " + demoPerson.surname
            : regName.trim() || display}
        </T>
        <T color={C.lime}>{email || demoPerson.email}</T>
      </Card>
      <Card style={{ padding: 12, gap: 5, borderRadius: 12 }}>
        <T size={12}>Yadda saxlanılmış sərnişinlər</T>
        {Array.from(new Set(tickets.map((t) => t.name))).map((t) => (
          <T bold key={t}>
            {t}
          </T>
        ))}
      </Card>
      <Card style={{ padding: 12, gap: 5, borderRadius: 12, marginBottom: 48 }}>
        <T size={12}>Tətbiq dili</T>
        <T bold>Azərbaycan dili</T>
      </Card>
      <Btn
        secondary
        onPress={() => {
          setEmail("");
          setRegister(false);
          setRegName("");
          setPassword("");
          root("auth");
        }}
      >
        Hesabdan çıx
      </Btn>
    </>
  );
}
export function Notifications({ back, upcoming, openTicket }: Journey) {
  return (
    <>
      <Header back={back} title={"Bildirişlər"} />
      {upcoming ? (
        <Pressable onPress={() => openTicket(upcoming)}>
          <Card style={{ minHeight: 100, gap: 16, marginTop: 18 }}>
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
