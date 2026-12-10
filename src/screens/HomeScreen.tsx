
import { SettingsPanel } from "@/components/SettingPanel"
import { router } from "expo-router"
import { useEffect, useState } from "react"
import { BackHandler, Image, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native"

type BtnProps = {
    label: string
    onPress: () => void
    primary?: boolean
}

function MenuButton({ label, onPress, primary }: BtnProps) {

    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => ({
                minWidth: primary ? 150 : 110,
                paddingVertical: primary ? 12 : 9,
                paddingHorizontal: 20, borderRadius: 14, borderWidth: 3,
                borderColor: primary ? "#2e7d32" : "#5d4037",
                backgroundColor: primary ? "#4caf50" : "#fff3d6",
                alignItems: "center", transform: [{ scale: pressed ? 0.95 : 1 }]
            })}
        >
            <Text
                style={{
                    fontSize: primary ? 20 : 15, fontWeight: "bold", color: primary ? "#fff" : "#5d4037"
                }}
            >
                {label}
            </Text>
        </Pressable>
    )
}

export default function HomeScreen() {

    const { width } = useWindowDimensions();
    const imgH = width * 9 / 16;
    const [showSetting, setShowSetting] = useState(false)

    useEffect(() => {
        if (!showSetting) return
        const sub = BackHandler.addEventListener("hardwareBackPress", () => {
            setShowSetting(false)
            return true
        })
        return () => sub.remove()
    }, [showSetting])

    return (
        <View style={{ flex: 1, backgroundColor: "#87ceeb" }}>
            <Image
                source={require("../../assets/images/start.jpeg")}
                resizeMode="stretch"
                style={{ position: "absolute", left: 0, top: -20, width: (width + 40), height: imgH }}
            />

            <View
                style={{
                    position: "absolute", left: 0, right: 0, bottom: 18,
                    flexDirection: "row", justifyContent: "center",
                    alignItems: "center", gap: 14,
                }}
            >
                <MenuButton label="Settings" onPress={() => { setShowSetting(true) }} />
                <MenuButton label="Play" primary onPress={() => router.push("/levels")} />
                {Platform.OS === "android" && (
                    <MenuButton label="Quit" onPress={() => BackHandler.exitApp()} />
                )}
            </View>

            {showSetting && (
                <Pressable
                    onPress={() => setShowSetting(false)}
                    style={{
                        position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: "rgba(0,0,0,0.55)",
                        alignItems: "center", justifyContent: "center",
                    }}
                >
                    <Pressable
                        onPress={() => { }}
                        style={{
                            width: 280, backgroundColor: "#fff3d6", borderRadius: 16,
                            borderWidth: 3, borderColor: "#5d4037",
                            padding: 16, gap: 12,
                        }}
                    >
                        <Text style={{ fontSize: 20, fontWeight: "bold", textAlign: "center", color: "#5d4037" }}>
                            Settings
                        </Text>

                        <SettingsPanel />

                        <Pressable
                            onPress={() => setShowSetting(false)}
                            style={{
                                backgroundColor: "#4caf50", borderRadius: 12,
                                borderWidth: 2, borderColor: "#2e7d32",
                                paddingVertical: 10, alignItems: "center",
                            }}
                        >
                            <Text style={{ color: "white", fontWeight: "bold", fontSize: 15 }}>Close</Text>
                        </Pressable>
                    </Pressable>
                </Pressable>
            )}

        </View>
    )
}
