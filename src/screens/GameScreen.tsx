import { Entity } from '@/engine/types'
import { useGameLoop } from '@/hooks/useGameLoop'
import React, { useEffect } from 'react'
import * as NavigationBar from "expo-navigation-bar"
import { Pressable, Text, useWindowDimensions, View } from 'react-native'
import { StatusBar } from "expo-status-bar"
import { ANIMALS, PRODUCTS, WAREHOUSE_CAPACITY } from '@/engine/config'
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

export default function GameScreen() {
    const { engine, entities, money, ground, warehouse, used } = useGameLoop()

    const chickenCount = entities.filter(e => e.type === 'chicken').length
    const canBuy = money >= ANIMALS.chicken.price && chickenCount < ANIMALS.chicken.max

    const hanldeBuyChicken = () => {
        const ok = engine.buyChicken()
        if (ok) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
        }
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
                paddingHorizontal: 12, paddingVertical: 6, alignItems: "center"
            }}>
                <Text style={{ fontSize: 14 }}>🏠 {used}/{WAREHOUSE_CAPACITY}</Text>
                <Text style={{fontSize: 14}}>
                    {PRODUCTS.egg.emoji} {warehouse.egg}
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
                    <Text style={{ fontSize: 12 }}>💰 {ANIMALS.chicken.price}</Text>
                    <Text style={{ fontSize: 10 }}>{chickenCount}/{ANIMALS.chicken.max}</Text>
                </Pressable>
            </View>

            <View style={{
                position: "absolute", top: 16, right: 16,
                backgroundColor: "#fff8e1", borderRadius: 10,
                paddingHorizontal: 12, paddingVertical: 6
            }}
            >
                <Text style={{ fontSize: 20 }}> 💰 {money} </Text>
            </View>

        </View>
    )
}
