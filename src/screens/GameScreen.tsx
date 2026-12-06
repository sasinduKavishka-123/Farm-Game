import { ANIMALS, FLOTER_TIME, GOAL_INFO, LEVELS, PRODUCTS, ProductType, TRIP_TIME, WAREHOUSE_CAPACITY } from '@/engine/config'
import { Entity } from '@/engine/types'
import { useGameLoop } from '@/hooks/useGameLoop'
import { useProgress } from '@/save/ProgressContext'
import * as Haptics from "expo-haptics"
import * as NavigationBar from "expo-navigation-bar"
import { useRouter } from 'expo-router'
import { StatusBar } from "expo-status-bar"
import { useEffect, useState } from 'react'
import { Pressable, Text, View } from 'react-native'

const BOB_SPEED = 10
const BOB_HEIGHT = 4

const POP_TIME = 0.5
const DROP_HEIGHT = 150

// ********** Animal movement BOB ********************
function getBob(e: Entity, time: number) {
    if (e.type !== "chicken" || e.state !== "walking") return 0

    return -Math.abs(Math.sin(time * BOB_SPEED + (e.bobPhase ?? 0))) * BOB_HEIGHT
}

// *********** entity popup ********************
function getPopScale(age: number) {
    const t = Math.min(age / POP_TIME, 1)
    const c1 = 2.1
    const c3 = c1 + 1
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

function getDropOffset(age: number) {
    const t = Math.min(age / POP_TIME, 1)
    return -Math.pow(1 - t, 2) * DROP_HEIGHT
}

// *********** Helpers **************

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const STRIP_W = 120
const STRIP_TRUCK_W = 28

const formatTime = (seconds: number) => {
    const s = Math.floor(seconds)
    const m = Math.floor(s / 60)
    return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`
}

function getStripPos(progress: number) {
    // 0 = farm ,  1 =city
    return progress < 0.5 ? (progress * 2) : (1 - progress) * 2
}


export default function GameScreen({ levelIndex = 0 }: { levelIndex?: number }) {

    const [menuOpen, setMenuOpen] = useState(false)
    const [panelOpen, setPanelOpen] = useState(false)
    const [showBaner, setShowBanner] = useState(false)

    const {
        engine, entities, money, ground, warehouse, used, truck, floaters,
        goals, levelTime, levelCompleted, targetTime
    } = useGameLoop(menuOpen || panelOpen || showBaner, levelIndex)

    const router = useRouter()
    const { completeLevel } = useProgress()

    const level = LEVELS[levelIndex]
    const nextLevel = LEVELS[levelIndex + 1]

    const chickenCount = entities.filter(e => e.type === 'chicken').length
    const canBuy = money >= ANIMALS.chicken.price && chickenCount < ANIMALS.chicken.max

    const productTypes = Object.keys(PRODUCTS) as ProductType[]

    const cargoUsed = productTypes.reduce(
        (sum, t) => sum + truck.cargo[t] * PRODUCTS[t].size, 0
    )
    const cargoValue = productTypes.reduce(
        (sum, t) => sum + truck.cargo[t] * PRODUCTS[t].value, 0
    );

    const canSend = truck.status === "waiting" && cargoUsed > 0

    const progress = truck.status === "away" ? (1 - truck.timeLeft / TRIP_TIME) : 0
    const goingToCity = progress < 0.5
    const stripPos = getStripPos(progress)

    const stars = levelTime <= targetTime ? 2 : 1

    const handleReset = () => {
        engine.reset()
        setPanelOpen(false)
        setMenuOpen(false)
        setShowBanner(false)
    }

    const handleQuit = () => {
        setMenuOpen(false)
        goToLevelSelect()
    }

    const handleSend = () => {
        if (engine.sendTruck()) {
            setPanelOpen(false)
        }
    }

    const hanldeBuyChicken = () => {
        const ok = engine.buyChicken()
        if (ok) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
        }
    }

    const closePanel = () => {
        engine.unloadAll()
        setPanelOpen(false)
    }

    const goToLevelSelect = () => {
        router.dismissTo("/")
    }

    const goToNextLevel = () => {
        if (nextLevel) router.replace(`/play/${nextLevel.id}`)
    }

    useEffect(() => {
        if (!levelCompleted) {
            setShowBanner(false)
            return
        }
        else {
            completeLevel(level.id, stars)
        }
        const t = setTimeout(() => setShowBanner(true), 800)
        return () => clearTimeout(t)
    }, [levelCompleted])

    return (
        <View style={{ flex: 1, backgroundColor: '#4e8f3a' }}>

            <StatusBar hidden />

            {/* ********* ground *********** */}
            <View
                style={{
                    position: "absolute",
                    left: ground.x,
                    top: ground.y,
                    width: ground.w,
                    height: ground.h,
                    backgroundColor: "#8bc34a",
                    borderWidth: 3,
                    borderColor: "#5d4037",
                    borderRadius: 12
                }}
            />

            {/* ******** entities **********  */}
            {entities.map(e => {
                const age = e.age ?? 99
                const popping = age < POP_TIME
                const scale = popping ? getPopScale(age) : 1
                const drop = popping && e.type === "chicken" ? getDropOffset(age) : 0

                return (
                    <Pressable
                        key={e.id}
                        onPress={() => engine.collect(e.id)}
                        style={{
                            position: "absolute", left: e.x,
                            top: e.y + getBob(e, engine.time) + drop
                        }}
                    >
                        <Text style={{
                            fontSize: 32,
                            transform: [
                                { scale },
                                { scaleX: e.facing === 1 ? -1 : 1 }
                            ]
                        }}>
                            {e.type === "chicken" ? "🐔" : "🥚"}
                        </Text>
                    </Pressable>
                )
            })}

            {/* ******** Buy Animals ****** */}
            <View style={{ position: "absolute", top: 12, left: 12, flexDirection: "row", gap: 8 }}>
                <Pressable
                    disabled={!canBuy}
                    onPress={hanldeBuyChicken}
                    style={{
                        opacity: canBuy ? 1 : 0.4, backgroundColor: "#fff8e1",
                        borderRadius: 10, paddingHorizontal: 10,
                        paddingVertical: 10, alignItems: "center"
                    }}
                >
                    <Text style={{ fontSize: 24 }}>{ANIMALS.chicken.emoji}</Text>
                    <Text style={{ fontSize: 12 }}>💵 {ANIMALS.chicken.price}</Text>
                    <Text style={{ fontSize: 10 }}>{chickenCount}/{ANIMALS.chicken.max}</Text>
                </Pressable>
            </View>

            {/* ************ Money and Drive Animation ************ */}
            <View style={{
                position: "absolute", top: 12, right: 12, flexDirection: "row",
                alignItems: "center", gap: 8
            }}
            >
                <View
                    style={{
                        backgroundColor: "#fff8e1", borderRadius: 10,
                        paddingHorizontal: 18, paddingVertical: 6,
                    }}>
                    <Text style={{ fontSize: 20 }}>💰 {money}</Text>
                </View>

                <View
                    style={{
                        width: STRIP_W + 56, height: 44, backgroundColor: "#fff8e1",
                        borderRadius: 10, paddingHorizontal: 4, justifyContent: "center"
                    }}
                >
                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                        <Text style={{ fontSize: 20 }}>🏡</Text>

                        <View style={{ width: STRIP_W, height: 28, justifyContent: "flex-end" }}>
                            <View style={{ height: 3, backgroundColor: "#bdbdbd", borderRadius: 2 }} />
                            {truck.status === "away" && (
                                <Text style={{
                                    position: "absolute", left: stripPos * (STRIP_W - STRIP_TRUCK_W),
                                    fontSize: 22, transform: [{ scaleX: goingToCity ? -1 : 1 }]
                                }}>
                                    🚚
                                </Text>
                            )}
                        </View>

                        <Text style={{ fontSize: 20 }}>🏢</Text>
                    </View>

                    <Text style={{ fontSize: 10, textAlign: "center" }}>
                        {truck.status === "away"
                            ? `away ${Math.ceil(truck.timeLeft)}s | 🪙 ${truck.pendingMoney}`
                            : "truck ready"}
                    </Text>
                </View>
            </View>

            {/* ******** Warehouse and Truck **************** */}
            <View
                pointerEvents="box-none"
                style={{
                    position: "absolute", bottom: 6, left: 0, right: 0,
                    flexDirection: "row", justifyContent: "center", alignItems: "flex-end", gap: 20
                }}
            >
                <View style={{ width: 70, alignItems: "center" }} pointerEvents="none">
                    {truck.status === "waiting" && <Text style={{ fontSize: 56 }}>🚚</Text>}
                </View>

                <Pressable
                    onPress={() => setPanelOpen(true)}
                    style={{
                        alignItems: "center", backgroundColor: "#a1887f", borderRadius: 10,
                        borderWidth: 3, borderColor: "#5d4037", paddingHorizontal: 16, paddingVertical: 4
                    }}
                >
                    <Text style={{ fontSize: 34 }}>🏠</Text>
                    <Text
                        style={{
                            fontSize: 12, fontWeight: "bold",
                            color: used >= WAREHOUSE_CAPACITY ? "#ffcdd2" : "white"
                        }}
                    >
                        {used}/{WAREHOUSE_CAPACITY}
                    </Text>
                </Pressable>

                <View style={{ width: 70 }} pointerEvents="none"></View>
            </View>

            {/* *********** floaters ************* */}
            {floaters.map(f => {
                const t = f.age / FLOTER_TIME;
                return (
                    <View key={f.id} pointerEvents="none" style={{ position: "absolute", left: f.x, top: f.y - t * 40 }}>
                        <Text style={{ fontSize: 22, fontWeight: "bold", color: "#2e7d32", opacity: 1 - t * t }}>
                            {f.text}
                        </Text>
                    </View>
                );
            })}

            {/* ***************** goals ************** */}
            <View
                pointerEvents='none'
                style={{
                    position: "absolute", bottom: 12, right: 12, backgroundColor: "#6d4c41", borderRadius: 12,
                    borderWidth: 2, borderColor: "#3e2723", padding: 8, gap: 6, minWidth: 150
                }}
            >
                {goals.map((g, i) => (
                    <View
                        key={i}
                        style={{
                            flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: g.done ? "#c8e6c9" : "#fff8e1",
                            borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4
                        }}
                    >
                        <Text style={{ fontSize: 20 }}>{GOAL_INFO[g.type].emoji}</Text>
                        <Text style={{ fontSize: 14, fontWeight: "bold", flex: 1 }}>
                            {g.current} / {g.amount}
                        </Text>
                        {g.done && <Text style={{ fontSize: 16, color: "#2e7d32" }}>✅</Text>}
                    </View>
                ))}

                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 }}>
                    <Text style={{ fontSize: 16 }}>⏱️</Text>
                    <Text
                        style={{ fontSize: 14, fontWeight: "bold", color: levelTime > targetTime ? "#ff8a80" : "white" }}
                    >
                        {formatTime(levelTime)}
                    </Text>
                    <Text style={{ fontSize: 12, color: "#ffe082" }}>
                        / {formatTime(targetTime)}
                    </Text>
                </View>

            </View>

            {/* ******** Menu button ********* */}
            <Pressable
                onPress={() => setMenuOpen(true)}
                style={{
                    position: "absolute", bottom: 12, left: 12,
                    backgroundColor: "#3f7fd8", borderRadius: 12,
                    borderWidth: 2, borderColor: "#1e4f9c",
                    paddingHorizontal: 18, paddingVertical: 8
                }}
            >
                <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 14 }}>Menu</Text>
            </Pressable>


            {/* ************* Cargo Panel ************** */}
            {panelOpen && (
                <Pressable
                    onPress={closePanel}
                    style={{
                        position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: "rgba(0,0,0,0.45)",
                        alignItems: "center", justifyContent: "center",
                        zIndex: 10, elevation: 10
                    }}
                >
                    <Pressable
                        onPress={() => { }}
                        style={{
                            width: 420, backgroundColor: "#fff8e1", borderRadius: 14,
                            padding: 14, gap: 10
                        }}
                    >
                        <Text style={{ fontSize: 16, fontWeight: "bold" }}>🚚 Load the truck</Text>

                        {truck.status === "away" && (
                            <Text style={{ fontSize: 12, color: "#c62828" }}>
                                Truck is away, back in {Math.ceil(truck.timeLeft)}s
                            </Text>
                        )}

                        {/* ---------- warehouse ------- */}
                        <View>
                            <Text style={{ fontSize: 12, marginBottom: 4 }}>
                                Warehouse (tap to load)
                            </Text>
                            <View style={{ flexDirection: "row", gap: 8 }}>
                                {productTypes.map(t => (
                                    <Pressable
                                        key={t}
                                        onPress={() => engine.loadToTruck(t)}
                                        style={{
                                            opacity: warehouse[t] > 0 ? 1 : 0.35,
                                            backgroundColor: "#ffffff", borderRadius: 10,
                                            padding: 8, alignItems: "center", minWidth: 64,
                                        }}
                                    >
                                        <Text style={{ fontSize: 28 }}>{PRODUCTS[t].emoji}</Text>
                                        <Text style={{ fontSize: 12 }}>x{warehouse[t]}</Text>
                                    </Pressable>
                                ))}
                            </View>
                        </View>

                        {/* ---------- truck ------- */}
                        <View>
                            <Text style={{ fontSize: 12, marginBottom: 4 }}>
                                Truck {cargoUsed}/{truck.capacity} (tap to remove)
                            </Text>
                            <View style={{ flexDirection: "row", gap: 8 }}>
                                {productTypes.map(t => (
                                    <Pressable
                                        key={t}
                                        onPress={() => engine.unloadFromTruck(t)}
                                        style={{
                                            opacity: truck.cargo[t] > 0 ? 1 : 0.35,
                                            backgroundColor: "#e8f5e9", borderRadius: 10,
                                            padding: 8, alignItems: "center", minWidth: 64,
                                        }}
                                    >
                                        <Text style={{ fontSize: 28 }}>{PRODUCTS[t].emoji}</Text>
                                        <Text style={{ fontSize: 12 }}>x{truck.cargo[t]}</Text>
                                    </Pressable>
                                ))}
                            </View>
                        </View>

                        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                            <Pressable onPress={closePanel} style={{ padding: 10 }} >
                                <Text style={{ fontSize: 14 }}>Close</Text>
                            </Pressable>

                            <Pressable
                                disabled={!canSend}
                                onPress={handleSend}
                                style={{
                                    opacity: canSend ? 1 : 0.4, alignItems: "center",
                                    backgroundColor: "#4caf50", borderRadius: 10,
                                    paddingHorizontal: 16, paddingVertical: 10,
                                }}
                            >
                                <Text style={{ fontSize: 14, color: "white", fontWeight: "bold" }}>
                                    Send 🪙 {cargoValue}
                                </Text>
                            </Pressable>
                        </View>

                    </Pressable>
                </Pressable>
            )}


            {/* ****************** Menu Panel ********************* */}
            {menuOpen && (
                <View
                    style={{
                        position: "absolute", top: 0, bottom: 0, left: 0, right: 0,
                        backgroundColor: "rgba(0,0,0,0.55)", alignItems: "center",
                        justifyContent: "center", zIndex: 20, elevation: 20
                    }}
                >
                    <View
                        style={{
                            width: 240, backgroundColor: "#fff8e1", borderRadius: 14,
                            padding: 16, gap: 10, alignItems: "stretch"
                        }}
                    >
                        <Text style={{ fontSize: 18, fontWeight: "bold", textAlign: "center" }}> Paused </Text>

                        <Pressable
                            onPress={() => { setMenuOpen(false) }}
                            style={{ backgroundColor: "#4caf50", borderRadius: 10, padding: 10, alignItems: "center" }}
                        >
                            <Text style={{ color: "#fff", fontWeight: "bold" }}>Resume</Text>
                        </Pressable>

                        <Pressable
                            onPress={handleReset}
                            style={{ backgroundColor: "#ffb300", borderRadius: 10, padding: 10, alignItems: "center" }}
                        >
                            <Text style={{ color: "#fff", fontWeight: "bold" }}>Restart</Text>
                        </Pressable>

                        <Pressable
                            onPress={handleQuit}
                            style={{ backgroundColor: "#e57373", borderRadius: 10, padding: 10, alignItems: "center" }}
                        >
                            <Text style={{ color: "#fff", fontWeight: "bold" }}>Quit</Text>
                        </Pressable>

                    </View>
                </View>
            )}

            {/* ************** End Panel ***************** */}
            {showBaner && (
                <View
                    style={{
                        position: "absolute", left: 0, right: 0, top: 0, bottom: 0,
                        backgroundColor: "rgba(0,0,0,0.5)",
                        alignItems: "center", justifyContent: "center",
                        zIndex: 25, elevation: 25
                    }}
                >
                    <View
                        style={{
                            width: 280, backgroundColor: "#fff8e1", borderRadius: 16,
                            borderWidth: 3, borderColor: "#ffb300",
                            padding: 18, gap: 8, alignItems: "center",
                        }}
                    >
                        <Text style={{ fontSize: 22, fontWeight: "bold" }}>levelCompleted</Text>

                        <Text style={{ fontSize: 30 }}>
                            {"⭐".repeat(stars)}{"☆".repeat(2 - stars)}
                        </Text>

                        <Text style={{ fontSize: 14 }}>
                            Time {formatTime(levelTime)} / {formatTime(targetTime)}
                        </Text>

                        <View style={{ flexDirection: "row", gap: 8, marginTop: 6 }}>
                            <Pressable
                                onPress={goToLevelSelect}
                                style={{ backgroundColor: "#e57373", borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10 }}
                            >
                                <Text style={{ color: "#fff", fontWeight: "bold" }}>Levels</Text>
                            </Pressable>

                            <Pressable
                                onPress={handleReset}
                                style={{ backgroundColor: "#ffb300", borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10 }}
                            >
                                <Text style={{ color: "#fff", fontWeight: "bold" }}>Play Again</Text>
                            </Pressable>

                            {nextLevel && (
                                <Pressable
                                    onPress={goToNextLevel}
                                    style={{ backgroundColor: "#4caf50", borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10 }}
                                >
                                    <Text style={{ color: "#fff", fontWeight: "bold" }}>Next</Text>
                                </Pressable>
                            )}
                        </View>

                    </View>
                </View>
            )}

        </View>
    )
}
