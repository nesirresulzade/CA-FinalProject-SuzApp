import React from "react";
import { Pressable, View } from "react-native";
import { Btn, Card, C, s, T, Tabs } from "../components/ui";
import { Header, Notice, RouteCard } from "../components/FlightUI";
import type { Journey } from "../booking/useJourney";
import { dateISO, dateLabel } from "../model";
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
export function BoardingPass({ current, message, setMessage, root }: Journey) {
  const [h, m] = current.time.split(":").map(Number);
  const boarding = new Date(Date.UTC(2000, 0, 1, h, m - 30))
    .toISOString()
    .slice(11, 16);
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
        info={dateLabel(current.date) + "   ·   " + current.flight}
      />
      <Card style={{ padding: 20, gap: 20 }}>
        <View style={s.spread}>
          <Info label="SƏRNİŞİN" value={current.name} />
          <Info label="UÇUŞ" value={current.flight} />
        </View>
        <View style={s.spread}>
          <Info label="MİNİK SAATI" value={boarding} />
          <Info label="QAPI" value="B12" />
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
        </View>
      </Card>
      <Notice message={message} />
      <Btn
        onPress={() =>
          printPass(current).catch(() => setMessage("PDF açıla bilmədi."))
        }
      >
        PDF yüklə
      </Btn>
      <Btn secondary onPress={() => root("home")}>
        Ana səhifəyə qayıt
      </Btn>
    </>
  );
}
export function Trips({ tickets, tripTab, setTripTab, openTicket }: Journey) {
  return (
    <>
      <T size={30} bold>
        Biletlərim
      </T>
      <Tabs
        values={["Aktiv uçuşlar", "Keçmiş uçuşlar"]}
        value={tripTab}
        onSelect={setTripTab}
      />
      {tickets
        .filter((t) => t.date >= dateISO(0) === (tripTab === "Aktiv uçuşlar"))
        .map((t) => (
          <Pressable key={t.ref} onPress={() => openTicket(t)}>
            <RouteCard
              from={t.from}
              to={t.to}
              info={dateLabel(t.date) + " · " + t.flight + " · " + t.seat}
            />
          </Pressable>
        ))}
      {!tickets.some(
        (t) => t.date >= dateISO(0) === (tripTab === "Aktiv uçuşlar"),
      ) && <T color={C.muted}>Bu bölmədə bilet yoxdur.</T>}
    </>
  );
}
export function Profile({
  display,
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
      <T size={30} bold>
        Profil
      </T>
      <Card color={C.ink}>
        <T size={25} bold color="white">
          {display}
        </T>
        <T color={C.lime}>{email || demoPerson.email}</T>
      </Card>
      <Card>
        <T size={12}>Yadda saxlanılmış sərnişinlər</T>
        {Array.from(new Set(tickets.map((t) => t.name))).map((t) => (
          <T bold key={t}>
            {t}
          </T>
        ))}
      </Card>
      <Card>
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
          <Card>
            <T bold>Minik talonunuz hazırdır</T>
            <T>
              {upcoming.from} → {upcoming.to}
            </T>
          </Card>
        </Pressable>
      ) : (
        <T>Yeni bildiriş yoxdur.</T>
      )}
    </>
  );
}
