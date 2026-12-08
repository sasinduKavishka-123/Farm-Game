import { EntityLayer } from '@/components/EntityLayer'
import { ANIMALS, AnimalType, FACTORIES, FACTORY_H, FACTORY_TOTAL_H, FACTORY_W, FLOTER_TIME, GOAL_INFO, isAnimal, LEVELS, MAX_FACTORY_LEVEL, nextBatchSize, nextUpgradeCost, PRODUCTS, ProductType, TRIP_TIME, UPGRADE_GAP, UPGRADE_H, WAREHOUSE_CAPACITY } from '@/engine/config'
import { Entity } from '@/engine/types'
import { useGameLoop } from '@/hooks/useGameLoop'
import { useProgress } from '@/save/ProgressContext'
import { useRouter } from 'expo-router'
import { StatusBar } from "expo-status-bar"
import { useCallback, useEffect, useState } from 'react'
import { AppState, Pressable, Text, View } from 'react-native'


// *********** Helpers **************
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
    const [introOpen, setIntroOpen] = useState(true)

    const {
        engine, money, ground, warehouse, used, truck, factories, goals,
        levelTime, levelCompleted, targetTime, counts, subscribe
    } = useGameLoop(menuOpen || panelOpen || showBaner || introOpen, levelIndex)

    const router = useRouter()
    const { completeLevel } = useProgress()

    const level = LEVELS[levelIndex]

    const animalTypes = Object.keys(ANIMALS) as AnimalType[]
    const countOf = (type: AnimalType) => counts[type]
    const canBuyType = (type: AnimalType) => money >= ANIMALS[type].price && countOf(type) < ANIMALS[type].max

    const productTypes = Object.keys(PRODUCTS) as ProductType[]

    const cargoUsed = productTypes.reduce(
        (sum, t) => sum + truck.cargo[t] * PRODUCTS[t].size, 0
    )
    const cargoValue = productTypes.reduce(
        (sum, t) => sum + truck.cargo[t] * PRODUCTS[t].value, 0
    );

    const inWarehouse = productTypes.filter(t => warehouse[t] > 0)
    const inTruck = productTypes.filter(t => truck.cargo[t] > 0)

    const canSend = truck.status === "waiting" && cargoUsed > 0

    const progress = truck.status === "away" ? (1 - truck.timeLeft / TRIP_TIME) : 0
    const goingToCity = progress < 0.5
    const stripPos = getStripPos(progress)

    const stars = levelTime <= targetTime ? 2 : 1

    const handleCollect = useCallback((id: number, type: Entity["type"]) => {
        const ok = engine.collect(id)
    }, [engine])

    const goalText = (type: string, amount: number) =>
        type === "money" ? `Earn ${amount}`
            : type === "chickens" || type === "cows" || type === "sheep" ? `Own ${amount}`
                : `Collect ${amount}`;

    const handleReset = () => {
        engine.reset()
        setPanelOpen(false)
        setMenuOpen(false)
        setShowBanner(false)
        setIntroOpen(true)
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

    const closePanel = () => {
        engine.unloadAll()
        setPanelOpen(false)
    }

    const goToLevelSelect = () => {
        router.dismissTo("/")
    }

    // ************ Auto pause on background *************
    useEffect(() => {
        const sub = AppState.addEventListener("change", state => {
            if (state !== "active") setMenuOpen(true)
        })
        return () => sub.remove()
    }, [])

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

            {/* ******** Buy Animals ****** */}
            <View style={{ position: "absolute", top: 12, left: 12, flexDirection: "row", gap: 8 }}>
                {animalTypes.map(type => {
                    const animal = ANIMALS[type]
                    const canBuy = canBuyType(type)

                    return (
                        <Pressable
                            key={type}
                            disabled={!canBuy}
                            onPress={() => engine.buyAnimal(type)}
                            style={{
                                opacity: canBuy ? 1 : 0.4, backgroundColor: "#fff8e1",
                                borderRadius: 10, paddingHorizontal: 10,
                                paddingVertical: 6, alignItems: "center", minWidth: 48
                            }}
                        >
                            <Text style={{ fontSize: 20 }}>{animal.emoji}</Text>
                            <Text style={{ fontSize: 12 }}>🪙 {animal.price}</Text>
                            <Text style={{ fontSize: 10 }}>{countOf(type)}/{animal.max}</Text>
                        </Pressable>
                    )
                })}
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

            {/* ******** Factories *****************  */}
            {factories.map(f => {
                const cfg = FACTORIES[f.type];
                const rect = engine.factoryRect(f.type);
                const progress = f.processing ? 1 - f.timeLeft / cfg.processTime : 0;
                const canAfford = money >= cfg.price;

                const upCost = nextUpgradeCost(f.type, f.level);   // null at max level
                const upBatch = nextBatchSize(f.type, f.level);
                const canUpgrade = upCost !== null && money >= upCost;

                return (
                    <View
                        key={f.type}
                        style={{ position: "absolute", left: rect.x, top: rect.y, width: FACTORY_W, height: FACTORY_TOTAL_H }}
                    >
                        <Pressable
                            onPress={() => (f.owned ? engine.tapFactory(f.type) : engine.buyFactory(f.type))}
                            style={{
                                height: FACTORY_H,
                                backgroundColor: f.owned ? "#ffe0b2" : "#bdbdbd",
                                borderRadius: 10, borderWidth: 3,
                                borderColor: f.owned ? "#e65100" : "#757575",
                                opacity: f.owned || canAfford ? 1 : 0.5,
                                alignItems: "center", justifyContent: "center",
                            }}
                        >
                            <Text style={{ fontSize: 26 }}>{cfg.emoji}</Text>
                            {f.owned ? (
                                <Text style={{ fontSize: 10, fontWeight: "bold" }}>
                                    Lv {f.level}/{MAX_FACTORY_LEVEL}
                                </Text>
                            ) : (
                                <Text style={{ fontSize: 11, fontWeight: "bold" }}>💰 {cfg.price}</Text>
                            )}
                        </Pressable>

                        {/* **** Upgrade Pill ********* */}
                        {f.owned && (upCost !== null) && (
                            <Pressable
                                onPress={() => engine.upgradeFactory(f.type)}
                                disabled={upCost === null}
                                style={{
                                    marginTop: UPGRADE_GAP, height: UPGRADE_H, borderRadius: 6,
                                    alignItems: "center", justifyContent: "center",
                                    backgroundColor: upCost === null ? "#9e9e9e" : "#4caf50",
                                    opacity: upCost === null || canUpgrade ? 1 : 0.45,
                                }}
                            >
                                <Text style={{ fontSize: 10, fontWeight: "bold", color: "white" }}>
                                    {upCost === null ? "MAX" : `⬆️  🪙${upCost}`}
                                </Text>
                            </Pressable>
                        )}

                        {/* ****** Progress Bar ********  */}
                        {f.owned && f.processing && (
                            <View
                                pointerEvents="none"
                                style={{
                                    position: "absolute", right: -10, top: 6, height: FACTORY_H - 12, width: 7,
                                    backgroundColor: "#fff", borderRadius: 4,
                                    borderWidth: 1, borderColor: "#e65100",
                                    justifyContent: "flex-end", overflow: "hidden",
                                }}
                            >
                                <View style={{ width: "100%", height: `${progress * 100}%`, backgroundColor: "#4caf50" }} />
                            </View>
                        )}
                    </View>
                );
            })}

            {/* ******** Entities ************ */}
            <EntityLayer
                engine={engine}
                subscribe={subscribe}
                onCollect={handleCollect}
            />


            {/* ******** Warehouse and Truck **************** */}
            <View
                pointerEvents="box-none"
                style={{
                    position: "absolute",
                    left: Math.max(8, ground.x - 120),
                    top: (ground.y + 35), width: 100, height: ground.h,
                    justifyContent: "center",
                    alignItems: "center", gap: 12,
                }}
            >
                {/* warehouse (top) */}
                <Pressable
                    onPress={() => setPanelOpen(true)}
                    style={{
                        alignItems: "center", backgroundColor: "#a1887f",
                        borderRadius: 10, borderWidth: 3, borderColor: "#5d4037",
                        paddingHorizontal: 16, paddingVertical: 4,
                    }}
                >
                    <Text style={{ fontSize: 52 }}>🏠</Text>
                    <Text
                        style={{
                            fontSize: 12, fontWeight: "bold",
                            color: used >= WAREHOUSE_CAPACITY ? "#ffcdd2" : "white",
                        }}
                    >
                        {used}/{WAREHOUSE_CAPACITY}
                    </Text>
                </Pressable>

                {/* parked truck (below): fixed-size slot, empty while away */}
                <View style={{ height: 64, justifyContent: "center" }} pointerEvents="none">
                    {truck.status === "waiting" && <Text style={{ fontSize: 48 }}>🚚</Text>}
                </View>
            </View>


            {/* ***************** goals ************** */}
            <View
                pointerEvents='none'
                style={{
                    position: "absolute", bottom: 12, right: 12, backgroundColor: "#6d4c41", borderRadius: 12,
                    borderWidth: 2, borderColor: "#3e2723", padding: 8, gap: 6, minWidth: 140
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
                        {g.done ?
                            (<Text style={{ fontSize: 16, color: "#2e7d32" }}>✅</Text>)
                            :
                            (<Text style={{ fontSize: 14, fontWeight: "600", flex: 1 }}>
                                {g.current} / {g.amount}
                            </Text>)
                        }
                    </View>
                ))}

                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 }}>
                    <Text style={{ fontSize: 16 }}>⏱️</Text>
                    <Text
                        style={{ fontSize: 14, fontWeight: "bold", color: levelTime > targetTime ? "#ff8a80" : "#fff" }}
                    >
                        {formatTime(levelTime)}
                    </Text>
                    <Text style={{ fontSize: 14, color: "#fff", fontWeight: "bold" }}>|</Text>
                    <Text style={{ fontSize: 12, color: "#ffe082", }}>
                        {formatTime(targetTime)}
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
                        <Text style={{ fontSize: 16, fontWeight: "bold", textAlign: "center" }}>Load the truck</Text>

                        {truck.status === "away" && (
                            <Text style={{ fontSize: 12, color: "#c62828" }}>
                                Truck is away, back in {Math.ceil(truck.timeLeft)}s
                            </Text>
                        )}

                        {/* ---------- warehouse ------- */}
                        <View>
                            <Text style={{ fontSize: 12, marginBottom: 4, fontWeight: "semibold" }}>
                                Warehouse (tap to load)
                            </Text>
                            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, minHeight: 72 }}>
                                {inWarehouse.length === 0 && (
                                    <Text style={{ fontSize: 12, opacity: 0.6 }}>Warehouse is Empty</Text>
                                )}
                                {inWarehouse.map(t => (
                                    <Pressable
                                        key={t}
                                        onPress={() => engine.loadToTruck(t)}
                                        style={{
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
                            <Text style={{ fontSize: 12, marginBottom: 4, fontWeight: "semibold" }}>
                                Truck {cargoUsed}/{truck.capacity} (tap to remove)
                            </Text>
                            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, minHeight: 72 }}>
                                {inTruck.length === 0 && (
                                    <Text style={{ fontSize: 12, opacity: 0.6 }}>Truck is Empty</Text>
                                )}
                                {inTruck.map(t => (
                                    <Pressable
                                        key={t}
                                        onPress={() => engine.unloadFromTruck(t)}
                                        style={{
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
                        </View>

                    </View>
                </View>
            )}

            {/* ************* Intro Panel ********************* */}
            {introOpen && (
                <View
                    style={{
                        position: "absolute", top: 0, bottom: 0, left: 0, right: 0,
                        backgroundColor: "rgba(0,0,0,0.55)",
                        alignItems: "center", justifyContent: "center",
                        zIndex: 18, elevation: 18
                    }}
                >
                    <View
                        style={{
                            width: 300, backgroundColor: "#fff8e1", borderRadius: 16,
                            borderWidth: 3, borderColor: "#ffb300",
                            padding: 16, gap: 10, alignItems: "stretch"
                        }}
                    >
                        <Text style={{ fontSize: 22, fontWeight: "bold", textAlign: "center" }}>
                            Level {level.id}
                        </Text>

                        <Text style={{ fontSize: 13, fontWeight: "bold" }}>Goals</Text>
                        {level.goals.map((g, i) => (
                            <View
                                key={i}
                                style={{
                                    flexDirection: "row", alignItems: "center", gap: 8,
                                    backgroundColor: "#fff", borderRadius: 8,
                                    paddingHorizontal: 10, paddingVertical: 6
                                }}
                            >
                                <Text style={{ fontSize: 22 }}>{GOAL_INFO[g.type].emoji}</Text>
                                <Text style={{ fontSize: 14 }}>{goalText(g.type, g.amount)}</Text>
                            </View>
                        ))}

                        <Text style={{ fontSize: 13, textAlign: "center" }}>
                            ⏱️ Finish within <Text style={{fontWeight:"bold"}}>{formatTime(level.targetTime)}</Text> for the bonus star
                        </Text>

                        <Pressable
                            onPress={() => setIntroOpen(false)}
                            style={{ backgroundColor: "#4caf50", borderRadius: 10, padding: 12, alignItems: "center" }}
                        >
                            <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>Start</Text>
                        </Pressable>

                    </View>
                </View>
            )}

        </View>
    )
}
