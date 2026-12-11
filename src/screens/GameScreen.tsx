import { pauseMusic, play, playMusic, resumeMusic } from '@/audio/audioManager'
import { EntityLayer } from '@/components/EntityLayer'
import PopOverlay from '@/components/PopOverlay'
import { SettingsPanel } from '@/components/SettingPanel'
import {
    ANIMALS, AnimalType, FACTORIES, FACTORY_H, FACTORY_TOTAL_H, FACTORY_W, FLOTER_TIME, GOAL_INFO, isAnimal,
    isProduct,
    LEVELS, MAX_BUILDING_LEVEL, MAX_FACTORY_LEVEL, nextBatchSize, nextTruckCost, nextUpgradeCost, nextWarehouseCost, PRODUCTS, ProductType, truckCapacity, UPGRADE_GAP, UPGRADE_H,
    UPGRADE_W,
    warehouseCapacity
} from '@/engine/config'
import { Entity } from '@/engine/types'
import { useGameLoop } from '@/hooks/useGameLoop'
import { useProgress } from '@/save/ProgressContext'
import { useRouter } from 'expo-router'
import { StatusBar } from "expo-status-bar"
import { useCallback, useEffect, useState } from 'react'
import { AppState, Image, Pressable, Text, View } from 'react-native'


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
        engine, subscribe, money, ground, warehouse, used, truck, factories,
        goals, levelTime, levelCompleted, targetTime, counts,
        warehouseLevel, truckLevel, capacity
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

    const progress = truck.status === "away" ? (1 - truck.timeLeft / truck.tripTime) : 0
    const goingToCity = progress < 0.5
    const stripPos = getStripPos(progress)

    const stars = levelTime <= targetTime ? 2 : 1

    const whCost = nextWarehouseCost(warehouseLevel)
    const whNext = whCost === null ? null : warehouseCapacity(warehouseLevel + 1)
    const canUpWh = whCost !== null && money >= whCost

    const trCost = nextTruckCost(truckLevel);
    const trNext = trCost === null ? null : truckCapacity(truckLevel + 1);
    const truckAway = truck.status === "away";
    const canUpTr = trCost !== null && !truckAway && money >= trCost;

    const handleCollect = useCallback((id: number, type: Entity["type"]) => {
        const ok = engine.collect(id)
        if (ok) { play("collect") }
        else if (isProduct(type)) play("error")

    }, [engine])

    const goalText = (type: string, amount: number) =>
        type === "money" ? `Earn ${amount}`
            : type === "chickens" || type === "cows" || type === "sheep" ? `Own ${amount}`
                : `Collect ${amount}`;

    const handleReset = () => {
        engine.reset()
        play("buttonClick")

        setPanelOpen(false)
        setMenuOpen(false)
        setShowBanner(false)
        setIntroOpen(true)
    }

    const handleQuit = () => {
        setMenuOpen(false)
        play("buttonClick")
        goToLevelSelect()
    }

    const handleSend = () => {
        if (engine.sendTruck()) {
            setPanelOpen(false)
            play("truckLeave")
        }
    }

    const closePanel = () => {
        engine.unloadAll()
        setPanelOpen(false)
    }

    const goToLevelSelect = () => {
        // router.dismissTo("/levels")
        router.back()
    }

    // ************ auto pause on background *************
    useEffect(() => {
        const sub = AppState.addEventListener("change", state => {
            if (state !== "active") {
                pauseMusic()
                setMenuOpen(true)
            }
        })
        return () => sub.remove()
    }, [])

    // *********** start or stop music ******************
    useEffect(() => {
        playMusic("game")
    }, []);

    useEffect(() => {
        if (!levelCompleted) {
            setShowBanner(false)
            return
        }
        else {
            completeLevel(level.id, stars)
        }
        const t = setTimeout(() => {
            setShowBanner(true)
            pauseMusic()
        }, 800)
        return () => clearTimeout(t)
    }, [levelCompleted])


    // ***********************************************
    // *********   Upgarde Pills    ******************
    // ***********************************************
    function UpgradePill({ cost, next, active, onPress, note }: {
        cost: number | null
        next: string | number | null
        active: boolean
        onPress: () => void
        note?: string
    }) {
        const max = cost === null
        return (
            <Pressable
                onPress={onPress}
                disabled={max}
                style={{
                    width: UPGRADE_W, height: UPGRADE_H, borderRadius: 10,
                    alignItems: "center", justifyContent: "center",
                    backgroundColor: max ? "#9e9e9e" : "#4caf50",
                    opacity: max || active ? 1 : 0.45,
                    display: max ? "none" : "flex"
                }}
            >
                {note ? (
                    <Text style={{ fontSize: 10, fontWeight: "bold", color: "white" }}>{note}</Text>
                ) : (
                    <Text style={{ fontSize: 11 }}>⬆️  <Text style={{ fontSize: 10, color: "white" }}>🪙{cost}</Text></Text>
                )}
            </Pressable>
        )
    }


    // ***********************************************
    // *********   Game Screen    ********************
    // ***********************************************

    return (
        <View style={{ flex: 1, backgroundColor: '#4e8f3a' }}>

            <Image
                source={require("../../assets/images/game.jpeg")}
                resizeMode="stretch"
                style={{
                    position: "absolute",
                    left: -8, top: -10,
                    width: (engine.width + 50),
                    height: engine.width * 9 / 16 - 60
                }}
            />

            {/* ********* ground *********** */}
            <View
                style={{
                    position: "absolute",
                    left: ground.x,
                    top: ground.y,
                    width: ground.w,
                    height: ground.h,
                    // backgroundColor: "#8bc34a",
                    // borderWidth: 3,
                    // borderColor: "#5d4037",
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
                                minWidth: 58, alignItems: "center", backgroundColor: "#fff3d6",
                                borderRadius: 12, borderWidth: 3, borderColor: "#8d5a2b",
                                paddingTop: 4, overflow: "hidden",
                                opacity: canBuy ? 1 : 0.5,
                            }}
                        >
                            <Text style={{ fontSize: 20 }}>{animal.emoji}</Text>
                            <Text style={{ fontSize: 10 }}>{countOf(type)}/{animal.max}</Text>
                            <View
                                style={{
                                    alignItems: "center", marginTop: 2, paddingVertical: 2,
                                    backgroundColor: canBuy ? "#6aa53a" : "#e8d5a8",
                                    alignSelf: "stretch"
                                }}
                            >
                                <Text style={{ fontSize: 12 }}>🪙 {animal.price}</Text>
                            </View>

                        </Pressable>
                    )
                })}
            </View>

            {/* ************ Money and Drive Animation ************ */}
            <View style={{
                position: "absolute", top: 6, right: 12, flexDirection: "row",
                alignItems: "center", gap: 8
            }}
            >

                <View
                    style={{
                        backgroundColor: "#5d3a1a", borderRadius: 10,
                        borderColor: "#8d5a2b", borderWidth: 2,
                        paddingHorizontal: 14, paddingVertical: 6,
                    }}>
                    <Text style={{ fontSize: 18, fontWeight: "bold", color: "#ffd54f" }}>💰 {money}</Text>
                </View>

                <View
                    style={{
                        width: STRIP_W + 56, height: 52, backgroundColor: "#fff8e1",
                        borderRadius: 10, borderWidth: 2, borderColor: "#8d5a2b", paddingHorizontal: 4, justifyContent: "center",
                        overflow: "hidden"
                    }}
                >
                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20 }}>

                        <View style={{ width: STRIP_W, height: 28, justifyContent: "flex-end" }}>
                            <View style={{ height: 3, borderRadius: 2 }} />
                            {truck.status === "away" && (
                                <Text style={{
                                    position: "absolute", left: stripPos * (STRIP_W - STRIP_TRUCK_W),
                                    fontSize: 22, transform: [{ scaleX: goingToCity ? -1 : 1 }],
                                    zIndex: 2
                                }}>
                                    🛻
                                </Text>
                            )}
                        </View>

                        <Image
                            source={require("../../assets/images/road.jpeg")}
                            resizeMode="stretch"
                            style={{
                                position: "absolute",
                                top: 0, left: 0, width: "130%", height: "150%"
                            }}
                        />

                    </View>

                    <Text style={{ fontSize: 10, textAlign: "center", color: "#4a2f14" }}>
                        {truck.status === "away"
                            ? `away ${Math.ceil(truck.timeLeft)}s | 🪙 ${truck.pendingMoney}`
                            : ""}
                    </Text>
                </View>
            </View>

            {/* ******** Factories *****************  */}
            {factories.map(f => {
                const cfg = FACTORIES[f.type];
                const rect = engine.factoryRect(f.type);
                const progress = f.processing ? 1 - f.timeLeft / cfg.processTime : 0;
                const canAfford = money >= cfg.price;

                const upCost = nextUpgradeCost(f.type, f.level);
                const upBatch = nextBatchSize(f.type, f.level);

                return (
                    <View
                        key={f.type}
                        style={{
                            position: "absolute",
                            left: rect.x - UPGRADE_W - UPGRADE_GAP, top: rect.y,
                            width: UPGRADE_W + UPGRADE_GAP + FACTORY_W, height: FACTORY_H
                        }}
                    >
                        {f.owned && (
                            <View style={{ position: "absolute", left: 0, top: (FACTORY_H - UPGRADE_H) / 2 }}>
                                <UpgradePill
                                    cost={upCost}
                                    next={upBatch}
                                    active={upCost !== null && money >= upCost}
                                    onPress={() => {
                                        if (engine.upgradeFactory(f.type)) play("upgrade")
                                    }}
                                />
                            </View>
                        )}

                        <Pressable
                            onPress={() => {
                                if (f.owned) {
                                    const ok = engine.tapFactory(f.type)
                                    play(ok ? "factoryStart" : "error")
                                }
                                else {
                                    if (engine.buyFactory(f.type)) play("buy")
                                }
                            }}
                            style={{
                                position: "absolute", left: UPGRADE_W + UPGRADE_GAP, top: 0,
                                width: FACTORY_W, height: FACTORY_H,
                                opacity: f.owned || canAfford ? 1 : 0.5,
                                alignItems: "center", justifyContent: "flex-end",
                            }}
                        >
                            <Image
                                source={cfg.image}
                                resizeMode="cover"
                                style={{
                                    position: "absolute", top: 0, left: 0, width: FACTORY_W, height: FACTORY_H,
                                    filter: f.owned ? [{ grayscale: "0%" }] : [{ grayscale: "80%" }]
                                }}
                            />

                            <View style={{
                                bottom: f.owned ? -15 : 0,
                                backgroundColor: "rgba(255,243,214,0.9)", borderRadius: 8, paddingHorizontal: 6
                            }}>
                                <Text style={{ fontSize: 10, fontWeight: "bold", color: "#5d4037" }}>
                                    {f.owned ? `Lv ${f.level}/${MAX_FACTORY_LEVEL}` : `💰 ${cfg.price}`}
                                </Text>
                            </View>

                        </Pressable>

                        {/* ***** Processing Bar ********** */}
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
            {(() => {
                const cx = ground.x + ground.w / 2;
                return (
                    <View
                        pointerEvents="box-none"
                        style={{
                            position: "absolute", left: cx - 210, width: 460, bottom: 2,
                            flexDirection: "row", alignItems: "center",
                        }}
                    >
                        {/* ****** Upgarade pill and Truck ****** */}
                        <View style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "flex-end" }}>
                            <UpgradePill
                                cost={trCost}
                                next={trNext}
                                active={canUpTr}
                                note={truckAway ? "away" : undefined}
                                onPress={() => {
                                    if (engine.upgradeTruck()) play("upgrade")
                                }}
                            />
                            <View style={{ width: 84, height: 60, alignItems: "center", justifyContent: "center" }} pointerEvents="none">
                                {truck.status === "waiting" &&
                                    <Image
                                        source={require("../../assets/images/truck.png")}
                                        resizeMode="contain"
                                        style={{
                                            left: 10, width: "170%", height: "170%"
                                        }}
                                    />
                                }
                            </View>
                        </View>

                        {/* ****** Warehouse ******** */}
                        <Pressable
                            onPress={() => {
                                setPanelOpen(true)
                                play("buttonClick")
                            }}
                            style={{
                                width: 72 * 1.5, height: 72 * 1.2,
                                marginHorizontal: 8, flexDirection: "row-reverse",
                                alignItems: "center", gap: 0,
                            }}
                        >
                            {/* <View style={{ alignItems: "center" }}>
                                <Text style={{ fontSize: 72 }}>🏠</Text>
                            </View> */}

                            {/* ****** Fill Bar ******* */}
                            <View
                                style={{
                                    width: 12, height: 56, backgroundColor: "#efebe9", borderRadius: 6,
                                    borderWidth: 1, borderColor: "#5d4037",
                                    justifyContent: "flex-end", overflow: "hidden",
                                }}
                            >
                                <View
                                    style={{
                                        width: "100%",
                                        height: `${Math.min(used / capacity, 1) * 100}%`,
                                        backgroundColor: used / capacity >= 0.9 ? "#e53935" : used / capacity >= 0.6 ? "#ffb300" : "#4caf50",
                                    }}
                                />
                            </View>
                        </Pressable>

                        {/* ***** Warehouse Upgarde Pill ****** */}
                        <View style={{ flex: 1, flexDirection: "row", justifyContent: "flex-start" }}>
                            <UpgradePill
                                cost={whCost}
                                next={whNext}
                                active={canUpWh}
                                onPress={() => {
                                    if (engine.upgradeWarehouse()) play("upgrade")
                                }}
                            />
                        </View>
                    </View>
                );
            })()}


            {/* ***************** goals ************** */}
            <View
                pointerEvents='none'
                style={{
                    position: "absolute", bottom: 12, right: 12,
                    backgroundColor: "#5d3a1a", borderRadius: 12,
                    borderWidth: 2, borderColor: "#8d5a2b",
                    padding: 8, gap: 6, minWidth: 150
                }}
            >
                {goals.map((g, i) => (
                    <View
                        key={i}
                        style={{
                            flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: g.done ? "#dcedc8" : "#fff3d6",
                            borderRadius: 8, borderWidth: 2, borderColor: g.done ? "#3f7a24" : "#e8d5a8",
                            paddingHorizontal: 8, paddingVertical: 4
                        }}
                    >
                        <Text style={{ fontSize: 20 }}>{GOAL_INFO[g.type].emoji}</Text>
                        {g.done ?
                            (<Text style={{ fontSize: 14, color: "#2e7d32" }}>✅</Text>)
                            :
                            (<Text style={{ fontSize: 14, fontWeight: "600", color: "#4a2f14", flex: 1 }}>
                                {g.current} / {g.amount}
                            </Text>)
                        }
                    </View>
                ))}

                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 }}>
                    <Text style={{ fontSize: 16 }}>⏱️</Text>
                    <Text
                        style={{ fontSize: 14, fontWeight: "bold", color: levelTime > targetTime ? "#ff8a80" : "#fff3d6" }}
                    >
                        {formatTime(levelTime)}
                    </Text>
                    <Text style={{ fontSize: 14, color: "#fff3d6", fontWeight: "bold" }}>|</Text>
                    <Text style={{ fontSize: 12, color: "#ffd54f", }}>
                        {formatTime(targetTime)}
                    </Text>
                </View>

            </View>

            {/* ******** Menu button ********* */}
            <Pressable
                onPress={() => {
                    setMenuOpen(true)
                    play("buttonClick")
                }}
                style={{
                    position: "absolute", bottom: 12, left: 12,
                    backgroundColor: "#ee1a05", borderRadius: 12,
                    borderWidth: 3, borderColor: "#7f1d1d",
                    paddingHorizontal: 20, paddingVertical: 8
                }}
            >
                <Text style={{ color: "#fff3d6", fontWeight: "bold", fontSize: 15 }}>Menu</Text>
            </Pressable>


            {/* ************* Cargo Panel ************** */}
            <PopOverlay visible={panelOpen} zIndex={10} onBackdropPress={closePanel}>
                <View
                    style={{
                        width: 445, backgroundColor: "#fff3d6",
                        borderRadius: 16, borderWidth: 4, borderColor: "#8d5a2b",
                        overflow: "hidden",
                        shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 3,
                        shadowOffset: { width: 0, height: 2 }, elevation: 4,
                    }}
                >
                    <View
                        style={{
                            backgroundColor: "#c62828", paddingVertical: 6, alignItems: "center",
                            borderBottomWidth: 2, borderBottomColor: "#7f1d1d",
                        }}
                    >
                        <Text style={{ fontSize: 18, fontWeight: "bold", color: "#fff3d6" }}>Load the truck</Text>
                    </View>

                    <View style={{ padding: 12, gap: 8 }}>

                        {/* ---------- warehouse ------- */}
                        <View>
                            <Text style={{ fontSize: 14, marginBottom: 4, fontWeight: "600", color: "#4a2f14" }}>
                                Warehouse {used}/{capacity}
                            </Text>
                            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, minHeight: 74 }}>
                                {inWarehouse.length === 0 && (
                                    <Text style={{ fontSize: 12, opacity: 0.6, color: "#4a2f14" }}>Warehouse is empty</Text>
                                )}
                                {inWarehouse.map(t => (
                                    <Pressable
                                        key={t}
                                        onPress={() => {
                                            engine.loadToTruck(t)
                                            play("buttonClick")
                                        }}
                                        style={{
                                            backgroundColor: "#ffffff", borderRadius: 10,
                                            borderWidth: 2, borderColor: "#8d5a2b",
                                            padding: 8, alignItems: "center", minWidth: 64
                                        }}
                                    >
                                        <Text style={{ fontSize: 28 }}>{PRODUCTS[t].emoji}</Text>
                                        <Text style={{ fontSize: 12, fontWeight: "bold", color: "#4a2f14" }}>x{warehouse[t]}</Text>
                                    </Pressable>
                                ))}
                            </View>
                        </View>

                        {/* ---------- truck ------- */}
                        <View>
                            <Text style={{ fontSize: 14, marginBottom: 4, fontWeight: "600", color: "#4a2f14" }}>
                                Truck {cargoUsed}/{truck.capacity}
                            </Text>
                            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, minHeight: 74 }}>
                                {inTruck.length === 0 && (
                                    <Text style={{ fontSize: 12, opacity: 0.6, color: "#4a2f14" }}>Truck is empty</Text>
                                )}
                                {inTruck.map(t => (
                                    <Pressable
                                        key={t}
                                        onPress={() => {
                                            engine.unloadFromTruck(t)
                                            play("buttonClick")
                                        }}
                                        style={{
                                            backgroundColor: "#dcedc8", borderRadius: 10,
                                            borderWidth: 2, borderColor: "#3f7a24",
                                            padding: 8, alignItems: "center", minWidth: 64
                                        }}
                                    >
                                        <Text style={{ fontSize: 28 }}>{PRODUCTS[t].emoji}</Text>
                                        <Text style={{ fontSize: 12, fontWeight: "bold", color: "#4a2f14" }}>x{truck.cargo[t]}</Text>
                                    </Pressable>
                                ))}
                            </View>
                        </View>

                        {/* ---------- buttons ------- */}
                        <View style={{ flexDirection: "row", gap: 12 }}>
                            <Pressable
                                onPress={() => {
                                    closePanel()
                                    play("buttonClick")
                                }}
                                style={{
                                    flex: 1, alignItems: "center", paddingVertical: 10,
                                    backgroundColor: "#e8d5a8", borderRadius: 10,
                                    borderWidth: 3, borderColor: "#8d5a2b"
                                }}
                            >
                                <Text style={{ fontSize: 14, fontWeight: "bold", color: "#4a2f14" }}>Close</Text>
                            </Pressable>

                            <Pressable
                                disabled={!canSend}
                                onPress={() => {
                                    handleSend()
                                    play("buttonClick")
                                }}
                                style={{
                                    flex: 1, alignItems: "center", paddingVertical: 10,
                                    backgroundColor: "#6aa53a", borderRadius: 10,
                                    borderWidth: 3, borderColor: "#3f7a24",
                                    opacity: canSend ? 1 : 0.4
                                }}
                            >
                                <Text style={{ fontSize: 14, color: "white", fontWeight: "bold" }}>
                                    Send 🪙 {cargoValue}
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </PopOverlay>


            {/* ****************** Menu Panel ********************* */}

            <PopOverlay visible={menuOpen} zIndex={20}>
                <View
                    style={{
                        width: 280, backgroundColor: "#fff3d6",
                        borderRadius: 16, borderWidth: 4, borderColor: "#8d5a2b",
                        overflow: "hidden",
                        shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 3,
                        shadowOffset: { width: 0, height: 2 }, elevation: 4,
                    }}
                >
                    <View
                        style={{
                            backgroundColor: "#c62828", paddingVertical: 6, alignItems: "center",
                            borderBottomWidth: 3, borderBottomColor: "#7f1d1d",
                        }}
                    >
                        <Text style={{ fontSize: 18, fontWeight: "bold", color: "#fff3d6" }}>Paused</Text>
                    </View>

                    <View style={{ gap: 12, padding: 12 }}>

                        <SettingsPanel />

                        <View style={{ gap: 8, justifyContent: "center" }}>
                            <Pressable
                                onPress={() => {
                                    play("buttonClick")
                                    setMenuOpen(false)
                                }}
                                style={{
                                    backgroundColor: "#6aa53a", borderRadius: 10,
                                    borderWidth: 3, borderColor: "#3f7a24",
                                    paddingVertical: 9, alignItems: "center"
                                }}
                            >
                                <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 14 }}>Resume</Text>
                            </Pressable>

                            <Pressable
                                onPress={handleReset}
                                style={{
                                    backgroundColor: "#ffd54f", borderRadius: 10,
                                    borderWidth: 3, borderColor: "#c79100",
                                    paddingVertical: 9, alignItems: "center"
                                }}
                            >
                                <Text style={{ color: "#4a2f14", fontWeight: "bold", fontSize: 14 }}>Restart</Text>
                            </Pressable>

                            <Pressable
                                onPress={handleQuit}
                                style={{
                                    backgroundColor: "#c62828", borderRadius: 10,
                                    borderWidth: 3, borderColor: "#7f1d1d",
                                    paddingVertical: 9, alignItems: "center"
                                }}
                            >
                                <Text style={{ color: "#fff3d6", fontWeight: "bold", fontSize: 14 }}>Quit</Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </PopOverlay>


            {/* ************** End Panel ***************** */}
            <PopOverlay visible={showBaner} zIndex={25}>
                <View
                    style={{
                        width: 320, backgroundColor: "#fff8e1", borderRadius: 16,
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
            </PopOverlay>


            {/* ************* Intro Panel ********************* */}
            <PopOverlay visible={false} zIndex={18} startDuration={1000}>
                <View
                    style={{
                        width: 300, backgroundColor: "#fff8e1", borderRadius: 16,
                        borderWidth: 3, borderColor: "#ffb300",
                        padding: 16, gap: 10, alignItems: "stretch",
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
                        ⏱️ Finish within <Text style={{ fontWeight: "bold" }}>{formatTime(level.targetTime)}</Text> for the bonus star
                    </Text>

                    <Pressable
                        onPress={() => {
                            setIntroOpen(false)
                            play("buttonClick")
                        }}
                        style={{ backgroundColor: "#4caf50", borderRadius: 10, padding: 12, alignItems: "center" }}
                    >
                        <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>Start</Text>
                    </Pressable>
                </View>
            </PopOverlay>

            <PopOverlay visible={introOpen} zIndex={18} startDuration={1000}>
                <View
                    style={{
                        width: 300, backgroundColor: "#fff3d6",
                        borderRadius: 16, borderWidth: 4, borderColor: "#8d5a2b",
                        overflow: "hidden",
                        shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 3,
                        shadowOffset: { width: 0, height: 2 }, elevation: 4,
                    }}
                >
                    <View
                        style={{
                            backgroundColor: "#c62828", paddingVertical: 6, alignItems: "center",
                            borderBottomWidth: 3, borderBottomColor: "#7f1d1d",
                        }}
                    >
                        <Text style={{ fontSize: 20, fontWeight: "bold", color: "#fff3d6" }}>
                            Level {level.id}
                        </Text>
                    </View>

                    <View style={{ padding: 12, gap: 8, alignItems: "stretch" }}>
                        <Text style={{ fontSize: 12, fontWeight: "bold", color: "#4a2f14" }}>Goals</Text>

                        {level.goals.map((g, i) => (
                            <View
                                key={i}
                                style={{
                                    flexDirection: "row", alignItems: "center", gap: 8,
                                    backgroundColor: "#ffffff", borderRadius: 8,
                                    borderWidth: 2, borderColor: "#e8d5a8",
                                    paddingHorizontal: 10, paddingVertical: 4
                                }}
                            >
                                <Text style={{ fontSize: 22 }}>{GOAL_INFO[g.type].emoji}</Text>
                                <Text style={{ fontSize: 14, fontWeight: "600", color: "#4a2f14"}}>
                                    {goalText(g.type, g.amount)}
                                </Text>
                            </View>
                        ))}

                        <View
                            style={{
                                backgroundColor: "#ffd54f", borderRadius: 8,
                                borderWidth: 2, borderColor: "#c79100",
                                paddingVertical: 4, paddingHorizontal: 8,
                            }}
                        >
                            <Text style={{ fontSize: 14, textAlign: "center", color: "#4a2f14", fontWeight:"600" }}>
                                <Text style={{fontSize:22, fontWeight:"bold"}}>⏱️</Text>{" "}
                                Record Time{"  "}
                                <Text style={{ fontSize:18 ,fontWeight: "bold" }}>{formatTime(level.targetTime)}</Text>
                            </Text>
                        </View>

                        <Pressable
                            onPress={() => {
                                setIntroOpen(false)
                                play("buttonClick")
                            }}
                            style={{
                                backgroundColor: "#6aa53a", borderRadius: 10,
                                borderWidth: 3, borderColor: "#3f7a24",
                                paddingVertical: 10, alignItems: "center"
                            }}
                        >
                            <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>Start</Text>
                        </Pressable>
                    </View>
                </View>
            </PopOverlay>

        </View>
    )
}
