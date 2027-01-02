import { Sections } from "../../shared/ui/Motion";
import React from "react";
import { View } from "react-native";
import { C, Field, T } from "../../shared/ui/ui";
import { Header } from "../../shared/ui/FlightUI";
import type { Journey } from "../../app/useJourney";
import { dayMonth } from "../../shared/model";
import { type Person } from "../../api/checkout/booking";

function formatBirthday(text: string) {
  return text
    .replace(/\D/g, "")
    .slice(0, 8)
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2}\.\d{2})(\d)/, "$1.$2");
}
export function Passenger({
  back,
  personIdx,
  count,
  assigned,
  people,
  setPeople,

  flight,
  round,
  outbound,
  date,
}: Pick<
  Journey,
  | "back"
  | "personIdx"
  | "count"
  | "assigned"
  | "people"
  | "setPeople"
  | "flight"
  | "round"
  | "outbound"
  | "date"
>) {
  return (
    <Sections>
      <Header back={back} title={"Sərnişin məlumatları"} />
      <View style={{ borderRadius: 12, backgroundColor: C.pale, padding: 13 }}>
        <T bold color={C.action}>
          {round ? outbound.code : flight.code} · {dayMonth(date)} ·{" "}
          {assigned[personIdx]}{" "}
          {round && " · " + flight.code + " · " + assigned[count + personIdx]}{" "}
          {count > 1 ? ` · ${personIdx + 1}/${count}` : ""}
        </T>
      </View>
      <T size={13}>
        Son sərnişindən sonra təsdiqlədiyiniz yerlər ödəniş üçün ən çox 10
        dəqiqə saxlanacaq.
      </T>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {(
          [
            "name",
            "surname",
            "dob",
            "gender",
            "doc",
            "email",
            "phone",
          ] as (keyof Person)[]
        ).map((k, i) => (
          <View key={k} style={{ width: i < 4 ? "48%" : "100%", flexGrow: 1 }}>
            <Field
              keyboardType={
                k === "dob"
                  ? "number-pad"
                  : k === "phone"
                    ? "phone-pad"
                    : k === "email"
                      ? "email-address"
                      : "default"
              }
              key={k}
              placeholder={k === "dob" ? "GG.AA.İİİİ" : undefined}
              label={
                [
                  "Ad",
                  "Soyad",
                  "Doğum tarixi",
                  "Cins",
                  "Pasport / şəxsiyyət vəsiqəsi",
                  "E-poçt",
                  "Telefon",
                ][i]
              }
              value={people[personIdx][k]}
              onChangeText={(v) =>
                setPeople((ps) =>
                  ps.map((p, j) =>
                    j === personIdx
                      ? { ...p, [k]: k === "dob" ? formatBirthday(v) : v }
                      : p,
                  ),
                )
              }
            />
          </View>
        ))}
      </View>
    </Sections>
  );
}
