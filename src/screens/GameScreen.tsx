import { useGameLoop } from '@/hooks/useGameLoop'
import React, { useEffect } from 'react'
import { Pressable, Text, useWindowDimensions, View } from 'react-native'

export default function GameScreen() {
    const { engine, entities, money, ground } = useGameLoop()

    return (
        <View style={{ flex: 1, backgroundColor: '#4e8f3a' }}>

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
                    style={{ position: "absolute", left: e.x, top: e.y }}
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
