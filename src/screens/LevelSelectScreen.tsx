import { LEVELS } from '@/engine/config'
import { getStars, isUnlocked } from '@/save/progress'
import { useProgress } from '@/save/ProgressContext'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { Pressable, Text, View } from 'react-native'

export default function LevelSelectScreen() {
    const router = useRouter()
    const { save, resetProgress } = useProgress()

    return (
        <View style={{
            flex: 1, backgroundColor: "#4e8f3a", alignItems: "center",
            justifyContent: "center", gap: 16
        }}>
            
            <StatusBar hidden />

            <Text style={{ fontSize: 26, fontWeight: "bold", color: "#fff" }}>
                Select Level
            </Text>

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, justifyContent: "center", maxWidth: 520 }}>
                {LEVELS.map(level => {
                    const unlocked = isUnlocked(save, level.id)
                    const stars = getStars(save, level.id)

                    return (
                        <Pressable
                            key={level.id}
                            disabled={!unlocked}
                            onPress={() => router.push(`../play/${level.id}`)}
                            style={{
                                width: 90, height: 100, borderRadius: 14,
                                backgroundColor: unlocked ? "#fff8e1" : "#9e9e9e",
                                borderWidth: 3, borderColor: unlocked ? "#ffb300" : "#757575",
                                alignItems: "center", justifyContent: "center", gap: 4,
                                opacity: unlocked ? 1 : 0.7
                            }}
                        >
                            {unlocked ? (
                                <>
                                    <Text style={{ fontSize: 28, fontWeight: "bold" }}>{level.id}</Text>
                                    <Text style={{ fontSize: 14 }}>
                                        {"⭐".repeat(stars)}{"☆".repeat(2 - stars)}
                                    </Text>
                                </>
                            ) : (
                                <Text style={{ fontSize: 32 }}>🔒</Text>
                            )}
                        </Pressable>
                    )
                })}
            </View>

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
