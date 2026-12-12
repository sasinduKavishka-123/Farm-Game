
import { play } from '@/audio/audioManager'
import { useMenuMusic } from '@/audio/useMenuMusic'
import { LEVELS } from '@/engine/config'
import { getStars, isUnlocked } from '@/save/progress'
import { useProgress } from '@/save/ProgressContext'
import { useRouter } from 'expo-router'
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const BG = require("../../assets/images/level-select.jpeg")

export default function LevelSelectScreen() {

    useMenuMusic()

    const router = useRouter()
    const { save, resetProgress } = useProgress()
    const { width } = useWindowDimensions();
    const imgH = width * 9 / 16;

    return (
        <View style={{ flex: 1, backgroundColor: "#87ceeb" }}>
            <Image
                source={BG}
                resizeMode="stretch"
                blurRadius={6}
                style={{ position: "absolute", left: 0, top: -20, width: (width + 40), height: imgH }}
            />

            <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.15)" }]} />

            <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 32 }}>
                <Text
                    style={{
                        fontSize: 32, fontWeight: "bold", color: "#fff3d6",
                        textShadowColor: "#5d4037", textShadowRadius: 6,
                        textShadowOffset: { width: 0, height: 3 },
                    }}
                >
                    Select Level
                </Text>

                <View
                    style={{
                        flexDirection: "row", flexWrap: "wrap", gap: 12,
                        justifyContent: "center", maxWidth: 560,
                    }}
                >
                    {LEVELS.map(level => {
                        const unlocked = isUnlocked(save, level.id);
                        const stars = getStars(save, level.id);

                        return (
                            <Pressable
                                key={level.id}
                                disabled={!unlocked}
                                onPress={() => {
                                    play("buttonClick")
                                    router.push(`/play/${level.id}`)
                                }}
                                style={{
                                    width: 84, height: 92, borderRadius: 16,
                                    borderWidth: 4,
                                    borderColor: unlocked ? "#8d5a2b" : "#6b6258",
                                    backgroundColor: unlocked ? "#fff3d6" : "#b8b0a2",
                                    alignItems: "center", justifyContent: "center",
                                    opacity: unlocked ? 1 : 0.85,
                                }}
                            >
                                {unlocked ? (
                                    <>
                                        <Text style={{ fontSize: 36, fontWeight: "bold", color: "#c62828" }}>
                                            {level.id}
                                        </Text>
                                        <Text style={{ fontSize: 20, color: "#f9a825" }}>
                                            {"★".repeat(stars)}
                                            <Text style={{ color: "#c9b99a" }}>{"★".repeat(2 - stars)}</Text>
                                        </Text>
                                    </>
                                ) : (
                                    <Text style={{ fontSize: 30 }}>🔒</Text>
                                )}
                            </Pressable>
                        );
                    })}
                </View>
            </View>

            {/* ******* Back button ********* */}
            <SafeAreaView>
                <Pressable
                onPress={() => {
                    play("buttonClick")
                    router.back()
                }}
                style={{
                    position: "absolute", left: 18, bottom: 14,
                    flexDirection: "row", alignItems: "center", gap: 6,
                    backgroundColor: "#fff3d6", borderRadius: 14,
                    borderWidth: 3, borderColor: "#5d4037",
                    paddingHorizontal: 20, paddingVertical: 8
                }}
            >
                <Text style={{ fontSize: 15, fontWeight: "bold", color: "#5d4037" }}>Back</Text>
            </Pressable>
            </SafeAreaView>


            {/* ************************
                    Development 
            **************************** */}
            {__DEV__ && (
                <Pressable
                    onPress={resetProgress}
                    style={{ position: "absolute", bottom: 12, right: 12, padding: 8 }}
                >
                    <Text style={{ fontSize: 11, color: "white", opacity: 0.7 }}>reset progress</Text>
                </Pressable>
            )}

        </View>
    )
}
