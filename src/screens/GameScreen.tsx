import { Entity } from '@/engine/types'
import { useGameLoop } from '@/hooks/useGameLoop'
import React, { useEffect, useState } from 'react'
import * as NavigationBar from "expo-navigation-bar"
import { Pressable, Text, useWindowDimensions, View } from 'react-native'
import { StatusBar } from "expo-status-bar"
import { ANIMALS, FLOTER_TIME, PRODUCTS, ProductType, TRIP_TIME, WAREHOUSE_CAPACITY } from '@/engine/config'
import * as Haptics from "expo-haptics"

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

function getTruckX(progress: number, parkedX: number, offX: number) {
    if (progress < 0.15) {
        const t = progress / 0.15
        return lerp(parkedX, offX, t * t)       // ease in
    }

    if (progress < 0.85) return offX

    const t = (progress - 0.85) / 0.15
    return lerp(offX, parkedX, 1 - (1 - t) * (1 - t))   // ease out
}



export default function GameScreen() {
    const { engine, entities, money, ground, warehouse, used, truck, floaters } = useGameLoop()

    const chickenCount = entities.filter(e => e.type === 'chicken').length
    const canBuy = money >= ANIMALS.chicken.price && chickenCount < ANIMALS.chicken.max

    const [panelOpen, setPanelOpen] = useState(false)

    const productTypes = Object.keys(PRODUCTS) as ProductType[]

    const cargoUsed = productTypes.reduce(
        (sum, t) => sum + truck.cargo[t] * PRODUCTS[t].size, 0
    )
    const cargoValue = productTypes.reduce(
        (sum, t) => sum + truck.cargo[t] * PRODUCTS[t].value, 0
    );

    const canSend = truck.status === "waiting" && cargoUsed > 0

    const progress = truck.status === "away" ? (1 - truck.timeLeft / TRIP_TIME) : 0
    const parkedX = ground.x + ground.w + 12
    const offX = engine.width + 40
    const truckX = getTruckX(progress, parkedX, offX)
    const truckY = ground.y + ground.h - 40
    const leaving = progress < 0.5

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

    useEffect(() => {
        NavigationBar.setVisibilityAsync("hidden")
    }, [])

    return (
        <View style={{ flex: 1, backgroundColor: '#4e8f3a' }}>

            <StatusBar hidden />

            <View style={{
                position: "absolute", top: 12, alignSelf: "center",
                backgroundColor: "#fff8e1", borderRadius: 10,
                paddingHorizontal: 12, paddingVertical: 3, alignItems: "center"
            }}>
                <Text style={{ fontSize: 18 }}>🏠</Text>
                <Text style={{ fontSize: 14 }}>
                    {used}/{WAREHOUSE_CAPACITY}
                </Text>
            </View>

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
                    <Text style={{ fontSize: 12 }}>🪙 {ANIMALS.chicken.price}</Text>
                    <Text style={{ fontSize: 10 }}>{chickenCount}/{ANIMALS.chicken.max}</Text>
                </Pressable>
            </View>

            <View style={{
                position: "absolute", top: 16, right: 16, backgroundColor: "#fff8e1",
                borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6
            }}
            >
                <Text style={{ fontSize: 20 }}> 💰 {money} </Text>
            </View>

            {/* ************* Truck ************** */}
            <Pressable
                disabled={truck.status === "away"}
                onPress={() => setPanelOpen(true)}
                style={{
                    position: "absolute", top: 70, right: 12, backgroundColor: "#fff8e1",
                    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6, alignItems: "center"
                }}
            >
                <Text style={{ fontSize: 28 }}>🚚</Text>
                {truck.status === "away" ? (
                    <>
                        <Text style={{ fontSize: 12 }}>
                            away {Math.ceil(truck.timeLeft)}s . 💵 {truck.pendingMoney}
                        </Text>
                        <View style={{ width: 90, height: 5, backgroundColor: "#ddd", borderRadius: 3, marginTop: 4 }}>
                            <View style={{ width: `${progress * 100}%`, height: 5, backgroundColor: "#4caf50", borderRadius: 3 }} />
                        </View>
                    </>
                ) : (
                    <Text style={{ fontSize: 12 }}>
                        {cargoUsed > 0 ? `loaded ${cargoUsed}/${truck.capacity}` : "ready"}
                    </Text>
                )}
            </Pressable>

            <View pointerEvents="none" style={{ position: "absolute", left: truckX, top: truckY }}>
                <Text style={{ fontSize: 40, transform: [{ scaleX: leaving && truck.status === "away" ? -1 : 1 }] }}>
                    🚚
                </Text>
            </View>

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

            {/* ************* Cargo Panel ************** */}
            {panelOpen && truck.status === "waiting" && (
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
                                    opacity: canSend ? 1 : 0.4,
                                    backgroundColor: "#4caf50", borderRadius: 10,
                                    paddingHorizontal: 16, paddingVertical: 10,
                                }}
                            >
                                <Text style={{ fontSize: 14, color: "white", fontWeight: "bold" }}>
                                    Send · 💵 {cargoValue}
                                </Text>
                            </Pressable>
                        </View>

                    </Pressable>
                </Pressable>
            )}

        </View>
    )
}
