
import { play } from "@/audio/audioManager"
import { useMenuMusic } from "@/audio/useMenuMusic"
import { SettingsPanel } from "@/components/SettingPanel"
import { router } from "expo-router"
import { useEffect, useRef, useState } from "react"
import { Animated, BackHandler, Easing, Image, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native"

type BtnProps = {
    label: string
    onPress: () => void
    primary?: boolean
}

function MenuButton({ label, onPress, primary }: BtnProps) {

    return (
        <Pressable
            onPress={onPress}
            style={{
                minWidth: primary ? 150 : 110,
                paddingVertical: primary ? 12 : 9,
                paddingHorizontal: 20, borderRadius: 14, borderWidth: 3,
                borderColor: primary ? "#2e7d32" : "#5d4037",
                backgroundColor: primary ? "#4caf50" : "#fff3d6",
                alignItems: "center"
            }}
        >
            <Text
                style={{
                    fontSize: primary ? 18 : 13, fontWeight: "bold", color: primary ? "#fff" : "#5d4037"
                }}
            >
                {label}
            </Text>
        </Pressable>
    )
}

function SettingsPopup({ onClose }: { onClose: () => void }) {
    const anim = useRef(new Animated.Value(0)).current

    useEffect(() => {
        Animated.timing(anim, {
            toValue: 1,
            duration: 280,
            easing: Easing.out(Easing.back(1.6)),
            useNativeDriver: true,
        }).start();
    }, [anim]);

    const close = () => {
        play("buttonClick")
        Animated.timing(anim, {
            toValue: 0,
            duration: 160,
            easing: Easing.in(Easing.quad),
            useNativeDriver: true,
        }).start(() => onClose());
    };

    const opacity = anim.interpolate({
        inputRange: [0, 1], outputRange: [0, 1], extrapolate: "clamp",
    });

    return (
        <Animated.View
            style={{
                position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
                backgroundColor: "rgba(0,0,0,0.55)",
                alignItems: "center", justifyContent: "center",
                opacity,
            }}
        >
            <Pressable style={StyleSheet.absoluteFill} onPress={close} />

            <Animated.View
                style={{
                    width: 300, backgroundColor: "#fff3d6",
                    borderRadius: 16, borderWidth: 4, borderColor: "#8d5a2b",
                    overflow: "hidden",
                    shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 3,
                    shadowOffset: { width: 0, height: 2 }, elevation: 4,
                    transform: [
                        { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
                        { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) },
                    ],
                }}
            >
                {/* title ribbon */}
                <View
                    style={{
                        backgroundColor: "#c62828", paddingVertical: 6, alignItems: "center",
                        borderBottomWidth: 3, borderBottomColor: "#7f1d1d",
                    }}
                >
                    <Text style={{ fontSize: 18, fontWeight: "bold", color: "#fff3d6" }}>Settings</Text>
                </View>

                <View style={{ padding: 12, gap: 10 }}>
                    <SettingsPanel />

                    <Pressable
                        onPress={close}
                        style={{
                            backgroundColor: "#6aa53a", borderRadius: 10,
                            borderWidth: 3, borderColor: "#3f7a24",
                            paddingVertical: 9, alignItems: "center"
                        }}
                    >
                        <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 15 }}>Close</Text>
                    </Pressable>
                </View>
            </Animated.View>
        </Animated.View>
    );
}

export default function HomeScreen() {

    useMenuMusic()

    const { width } = useWindowDimensions();
    const imgH = width * 9 / 16;
    const [showSetting, setShowSetting] = useState(false)

    const fade = useRef(new Animated.Value(0)).current
    const [buttonsReady, setButtonReady] = useState(false)

    useEffect(() => {
        const anim = Animated.timing(fade, {
            toValue: 1,
            duration: 700,
            delay: 3500,
            useNativeDriver: true,
        })
        anim.start(() => setButtonReady(true));
        return () => anim.stop();
    }, [fade])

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

            <Animated.View
                pointerEvents={buttonsReady ? "auto" : "none"}
                style={{
                    position: "absolute", left: 0, right: 0, bottom: 18,
                    flexDirection: "row", justifyContent: "center",
                    alignItems: "center", gap: 14,
                    opacity: fade,
                    transform: [
                        {
                            translateY: fade.interpolate({
                                inputRange: [0, 1],
                                outputRange: [20, 0]
                            })
                        }
                    ]
                }}
            >
                <MenuButton label="Settings" onPress={() => {
                    setShowSetting(true)
                    play("buttonClick")
                }} />
                <MenuButton label="Play" primary onPress={() => {
                    play("buttonClick")
                    router.push("/levels")
                }} />
                {Platform.OS === "android" && (
                    <MenuButton label="Quit" onPress={() => {
                        play("buttonClick")
                        BackHandler.exitApp()
                    }} />
                )}
            </Animated.View>

            {showSetting && (
                <SettingsPopup onClose={() => setShowSetting(false)} />
            )}

        </View>
    )
}
