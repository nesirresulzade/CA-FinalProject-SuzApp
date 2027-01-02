import { ListSkeleton } from "../../shared/ui/Skeleton";
import { Sections } from "../../shared/ui/Motion";
import React from "react";
import { activeTrip } from "../../api/trips/tickets";
import { Pressable, View } from "react-native";
import { Glyph } from "../../shared/ui/Scenery";
import { Btn, Card, C, s, T, Tabs, feedback } from "../../shared/ui/ui";
import { Header, Notice, RouteCard } from "../../shared/ui/FlightUI";
import type { Journey } from "../../app/useJourney";
import { dateLabel, stopLabel } from "../../shared/model";

import { RequestError } from "../../api/core/client";
import { downloadPass } from "../../api/trips/downloadPass";
import { savePdf } from "./savePdf";
import { PassQR } from "./pass";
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
export function BoardingPass({ current }: Pick<Journey, "current">) {
  if (current.cancelled) return <T>Bilet ləğv edilib.</T>;
  const boarding = current.boarding.slice(11, 16);
  return (
    <Sections>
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
          current.delayed ? "Gecikir" : stopLabel(current.direct),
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
          <Info label="QAPI" value={current.gate ?? "—"} />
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
    </Sections>
  );
}
export function Download({
  current,
  token,
}: Pick<Journey, "current" | "token">) {
  const [notice, setNotice] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState("");
  async function save() {
    if (pending) return;
    setPending(true);
    setNotice("");
    setError("");
    try {
      const bytes = await downloadPass(token, current.id);
      setNotice(
        await savePdf(bytes, "Suz-" + current.id.replace(/-/g, "") + ".pdf"),
      );
    } catch (error) {
      setError(
        error instanceof RequestError
          ? error.message
          : "PDF saxlanılmadı. Qovluq icazəsini yoxla.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <Btn secondary busy={pending} onPress={save}>
        PDF yüklə
      </Btn>
      {!!notice && (
        <T center size={14} color={C.muted}>
          {notice}
        </T>
      )}
      <Notice message={error} />
    </>
  );
}
export function PastPass({ current, back }: Pick<Journey, "current" | "back">) {
  return (
    <Sections>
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
          Minik {current.boarding.slice(11, 16)} / Qapı {current.gate ?? "—"}
        </T>
      </Card>
    </Sections>
  );
}
export function Trips({
  token,
  cancel,
  ready,
  cancelling,
  tripError,
  tickets,
  tripTab,
  setTripTab,
  openTicket,
  root,
}: Pick<
  Journey,
  | "token"
  | "cancel"
  | "ready"
  | "cancelling"
  | "tripError"
  | "tickets"
  | "tripTab"
  | "setTripTab"
  | "openTicket"
  | "root"
>) {
  const active = tripTab === "Aktiv uçuşlar";
  const [confirm, setConfirm] = React.useState("");
  const filtered = tickets.filter((t) => activeTrip(t) === active);
  return (
    <Sections>
      <Header title="Biletlərim" back={() => root("home")} />
      <Tabs
        values={["Aktiv uçuşlar", "Keçmiş uçuşlar"]}
        value={tripTab}
        onSelect={setTripTab}
      />
      {!ready && <ListSkeleton />}
      {!!tripError && <T>{tripError}</T>}
      {filtered.map((t) => (
        <View key={t.ref} style={{ gap: 6 }}>
          <Pressable
            accessibilityRole="button"
            style={feedback}
            key={t.ref}
            disabled={!!t.cancelled}
            onPress={() => openTicket(t)}
          >
            {active ? (
              <RouteCard
                from={t.from}
                to={t.to}
                info={[
                  dateLabel(t.date),
                  t.flight,
                  t.delayed ? "Gecikir" : stopLabel(t.direct),
                  t.seat,
                ].join(" · ")}
              />
            ) : (
              <Card style={{ minHeight: 133, gap: 12 }}>
                <T bold size={28}>
                  {t.from} → {t.to}
                </T>
                <T color={C.muted}>
                  {dateLabel(t.date)} · {t.flight}{" "}
                  {t.cancelled ? " · Ləğv olunub" : ""}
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
          {active && <Download token={token} current={t} />}
          {active &&
            t.refundable &&
            (confirm === t.id ? (
              <>
                <Btn
                  onPress={() => {
                    setConfirm("");
                    void cancel(t.id);
                  }}
                >
                  {"Ləğvi təsdiqlə · " + t.total + " ₼ geri al"}
                </Btn>
                <Btn secondary onPress={() => setConfirm("")}>
                  İmtina
                </Btn>
              </>
            ) : (
              <Btn
                secondary
                disabled={!!cancelling}
                busy={cancelling === t.id}
                onPress={() => setConfirm(t.id)}
              >
                {"Bileti ləğv et · " + t.fare}
              </Btn>
            ))}
        </View>
      ))}
      {ready && !tripError && !filtered.length && (
        <T color={C.muted}>Bu bölmədə bilet yoxdur.</T>
      )}
    </Sections>
  );
}
