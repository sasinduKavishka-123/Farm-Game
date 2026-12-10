import { ANIMALS, isAnimal, PRODUCTS } from "@/engine/config"
import { Entity } from "@/engine/types"
import { memo } from "react"
import { Pressable, Text } from "react-native"

export const POP_TIME = 0.5
const DROP_HEIGHT = 30
const BOB_SPEED = 10
const BOB_HEIGHT = 4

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

type Props = {
    id: number
    type: Entity["type"]
    x: number
    y: number
    dir: number
    walking: boolean
    time: number
    bobPhase: number
    age: number
    onCollect: (id: number, type: Entity["type"]) => void
    size: number
}

export const EntityView = memo(function EntityView({
    id, type, x, y, dir, walking, time, bobPhase, age, onCollect, size
}: Props) {
    const animal = isAnimal(type)
    const popping = age < POP_TIME
    const scale = popping ? getPopScale(age) : 1
    const drop = popping && animal ? getDropOffset(age) : 0
    const bob = walking
        ? -Math.abs(Math.sin(time * BOB_SPEED + bobPhase)) * BOB_HEIGHT * (size / 32)
        : 0
    const emoji = animal ? ANIMALS[type].emoji : PRODUCTS[type].emoji

    return (
        <Pressable
            onPress={() => onCollect(id, type)}
            style={{ position: "absolute", left: x, top: (y + bob + drop) }}
        >
            <Text
                style={{
                    fontSize: size, transform: [{ scale }, { scaleX: dir === 1 ? -1 : 1 }]
                }}
            >
                {emoji}
            </Text>
        </Pressable>
    )
})