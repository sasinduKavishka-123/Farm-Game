import { Pressable, Text, View } from "react-native";
import { useProgress } from "../save/ProgressContext";
import { Settings } from "@/engine/types";

const ROWS: { key: keyof Settings; label: string }[] = [
  { key: "sound", label: "🔊 Sound" },
  { key: "music", label: "🎵 Music" },
];

export function SettingsPanel() {
  const { save, setSetting } = useProgress();
  return (
    <View style={{ gap: 8 }}>
      {ROWS.map(r => {
        const on = save.settings[r.key];
        return (
          <Pressable
            key={r.key}
            onPress={() => setSetting(r.key, !on)}
            style={{
              flexDirection: "row", justifyContent: "space-between", alignItems: "center",
              backgroundColor: "#fff", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8,
            }}
          >
            <Text style={{ fontSize: 14 }}>{r.label}</Text>
            <Text style={{ fontSize: 13, fontWeight: "bold", color: on ? "#2e7d32" : "#9e9e9e" }}>
              {on ? "ON" : "OFF"}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}