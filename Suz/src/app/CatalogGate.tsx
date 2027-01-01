import { useEffect, useState, type ReactNode } from "react";
import { View, Text, Button } from "react-native";
import { loadCatalog } from "../api/airports/catalog";
export function CatalogGate({ children }: { children: ReactNode }) {
  const [version, retry] = useState(0),
    [status, set] = useState("loading");
  useEffect(() => {
    let live = true;
    set("loading");
    loadCatalog(() => live)
      .then(() => live && set("ready"))
      .catch(() => live && set("failed"));
    return () => {
      live = false;
    };
  }, [version]);
  if (status === "ready") return children;
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      {status === "failed" ? (
        <Button
          title="Kataloqu yenidən yüklə"
          onPress={() => retry((v) => v + 1)}
        />
      ) : (
        <Text>Uçuş kataloqu yüklənir…</Text>
      )}
    </View>
  );
}
