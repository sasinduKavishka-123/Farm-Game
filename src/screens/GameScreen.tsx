import { Entity } from '@/engine/types'
import { useGameLoop } from '@/hooks/useGameLoop'
import React, { useEffect } from 'react'
import * as NavigationBar from "expo-navigation-bar"
import { Pressable, Text, useWindowDimensions, View } from 'react-native'
import { StatusBar } from "expo-status-bar"

const BOB_SPEED = 10
const BOB_HEIGHT = 4

function getBob(e: Entity, time: number) {
    if (e.type !== "chicken" || e.state !== "walking") return 0

    return -Math.abs(Math.sin(time * BOB_SPEED + (e.bobPhase ?? 0))) * BOB_HEIGHT
}

export default function GameScreen() {
    const { engine, entities, money, ground } = useGameLoop()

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

            <Text style={{
                position: "absolute", top: 16, left: 16, fontSize: 20
            }}
            >💰 {money}</Text>

        </View>
    )
}
