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
              backgroundColor: "#ffffff", borderRadius: 10,
              borderWidth: 2, borderColor: "#e8d5a8",
              paddingHorizontal: 10, paddingVertical: 6
            }}
          >
            <Text style={{ fontSize: 14, fontWeight: "600", color: "#4a2f14" }}>{r.label}</Text>

            {/* ON/OFF pill */}
            <View
              style={{
                minWidth: 44, paddingVertical: 2, paddingHorizontal: 8,
                borderRadius: 999, borderWidth: 2, alignItems: "center",
                backgroundColor: on ? "#6aa53a" : "#e8d5a8",
                borderColor: on ? "#3f7a24" : "#8d5a2b",
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "bold", color: on ? "#ffffff" : "#4a2f14" }}>
                {on ? "ON" : "OFF"}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  )
}