import { passwordChecks } from "./password";
import React from "react";
import { Pressable, View } from "react-native";
import { C, Field, T } from "../../shared/ui/ui";
import { Sky, Brand } from "../../shared/ui/Scenery";
import { Header } from "../../shared/ui/FlightUI";
import type { AuthState } from "./useAuth";

export function Auth({
  register,
  setRegister,
  regName,
  setRegName,
  email,
  setEmail,
  password,
  setPassword,
  busy,

  setMessage,
  back,
}: AuthState) {
  return (
    <View style={{ flexGrow: 1 }}>
      <View style={{ height: 146 }}>
        <Sky />
      </View>
      <View
        style={{
          padding: 22,
          gap: 14,
          marginTop: -26,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          backgroundColor: C.paper,
        }}
      >
        <Header
          title={register ? "Hesab yarat" : "Hesabına daxil ol"}
          back={back}
        />
        <View
          style={{ gap: 12, marginTop: 2, minHeight: register ? 197 : 164 }}
        >
          {register && (
            <Field
              label="Ad və soyad"
              value={regName}
              onChangeText={setRegName}
            />
          )}
          <Field
            label="E-poçt"
            placeholder="aylin@example.az"
            value={email}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            onChangeText={setEmail}
          />
          <Field
            label="Şifrə"
            placeholder={register ? "Ən azı 8 simvol" : "Şifrəni daxil et"}
            maxLength={256}
            autoCapitalize="none"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          {register ? (
            <View style={{ gap: 5 }}>
              {passwordChecks(password).map(([label, ok]) => (
                <T key={label} size={13} color={ok ? "#007358" : C.muted}>
                  {ok ? "✓  " : "○  "}
                  {label}
                </T>
              ))}
            </View>
          ) : (
            <T size={13} color={C.muted}>
              Yeni şifrə üçün ən azı 8 simvol, böyük və kiçik latın hərfi, rəqəm
              və xüsusi işarə (! @ # $ kimi) tələb olunur.
            </T>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          style={{ paddingVertical: 12 }}
          onPress={() => {
            if (busy) return;
            setPassword("");
            setRegister(!register);
            setMessage("");
          }}
        >
          <T center bold color={C.action} size={14}>
            {register ? "Hesabın var? Daxil ol" : "Qeydiyyatdan keç"}
          </T>
        </Pressable>
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ alignItems: "center", padding: 24 }}>
        <Brand light={false} size={22} />
      </View>
    </View>
  );
}
