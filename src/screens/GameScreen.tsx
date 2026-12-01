import { useGameLoop } from '@/hooks/useGameLoop'
import React from 'react'
import { Pressable, Text, View } from 'react-native'

export default function GameScreen() {
    const { engine, entities, money } = useGameLoop()

    return (
        <View style={{ flex: 1, backgroundColor: '#8bc34a' }}>
            <Text className='mt-12 text-xl'>💰 {money}</Text>

            {entities.map(e => (
                <Pressable
                    key={e.id}
                    onPress={() => engine.collect(e.id)}
                    style={{ position: "absolute", left: e.x, top: e.y }}
                >
                    <Text style={{ fontSize: 32 }}>
                        {e.type === "chicken" ? "🐔" : "🥚"}
                    </Text>
                </Pressable>
            ))}
        </View>
    )
}
