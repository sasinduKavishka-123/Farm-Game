import { Entity } from '@/engine/types'
import { useGameLoop } from '@/hooks/useGameLoop'
import React, { useEffect } from 'react'
import * as NavigationBar from "expo-navigation-bar"
import { Pressable, Text, useWindowDimensions, View } from 'react-native'
import { StatusBar } from "expo-status-bar"
import { ANIMALS } from '@/engine/config'

const BOB_SPEED = 10
const BOB_HEIGHT = 4

function getBob(e: Entity, time: number) {
    if (e.type !== "chicken" || e.state !== "walking") return 0

    return -Math.abs(Math.sin(time * BOB_SPEED + (e.bobPhase ?? 0))) * BOB_HEIGHT
}

export default function GameScreen() {
    const { engine, entities, money, ground } = useGameLoop()

    const chickenCount = entities.filter(e => e.type === 'chicken').length
    const canBuy = money >= ANIMALS.chicken.price && chickenCount < ANIMALS.chicken.max

    useEffect(() => {
        NavigationBar.setVisibilityAsync("hidden")
    }, [])

    return (
        <View style={{ flex: 1, backgroundColor: '#4e8f3a' }}>

            <StatusBar hidden />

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

            {entities.map(e => (
                <Pressable
                    key={e.id}
                    onPress={() => engine.collect(e.id)}
                    style={{ position: "absolute", left: e.x, top: e.y + getBob(e, engine.time) }}
                >
                    <Text style={{
                        fontSize: 32,
                        transform: [{ scaleX: e.type === "chicken" && e.facing === 1 ? -1 : 1 }]
                    }}>
                        {e.type === "chicken" ? "🐔" : "🥚"}
                    </Text>
                </Pressable>
            ))}

            {/* ******** By Animals ****** */}
            <View style={{ position: "absolute", top: 12, left: 12, flexDirection: "row", gap: 8 }}>
                <Pressable
                    disabled={!canBuy}
                    onPress={() => engine.buyChicken() }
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
