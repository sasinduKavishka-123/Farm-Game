import { ANIMALS, FLOTER_TIME, isAnimal } from "@/engine/config";
import { Engine } from "@/engine/Engine";
import { Entity, Floater } from "@/engine/types";
import { memo, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { EntityView, POP_TIME } from "./EntityView";

type Frame = {
    entities: Entity[]
    floaters: Floater[]
    time: number
}

type Props = {
    engine: Engine
    subscribe: (fn: () => void) => () => void
    onCollect: (id: number, type: Entity["type"]) => void
}

export const EntityLayer = memo(function EntityLayer({ engine, subscribe, onCollect }: Props) {
    const [frame, setFrame] = useState<Frame>({ entities: [], floaters: [], time: 0 })

    useEffect(() => {
        return subscribe(() =>
            setFrame({
                entities: engine.entities.map(e => ({ ...e })),
                floaters: engine.floaters.map(f => ({ ...f })),
                time: engine.time
            })
        )
    }, [engine, subscribe])

    return (
        <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
            {frame.entities.map(e => {
                const animal = isAnimal(e.type)
                const walking = animal && e.state === "walking"
                const dir = isAnimal(e.type) ? (e.facing ?? 1) * ANIMALS[e.type].flip : 0

                return (
                    <EntityView
                        key={e.id}
                        id={e.id}
                        type={e.type}
                        x={e.x}
                        y={e.y}
                        dir={dir}
                        walking={walking}
                        time={walking ? frame.time : 0}
                        bobPhase={e.bobPhase ?? 0}
                        age={Math.min(e.age ?? POP_TIME, POP_TIME)}
                        onCollect={onCollect}
                        size={isAnimal(e.type) ? ANIMALS[e.type].size : 28}
                    />
                )
            })}

            {frame.floaters.map(f => {
                const t = f.age / FLOTER_TIME
                return (
                    <View
                        key={f.id}
                        pointerEvents="none"
                        style={{ position: "absolute", left: f.x, top: (f.y - t * 40) }}
                    >
                        <Text style={{ fontSize: 22, fontWeight: "bold", color: "#2e7d32", opacity: (1 - t * t) }}>
                            {f.text}
                        </Text>
                    </View>
                )
            })}
        </View>
    )
})