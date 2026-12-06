import { Engine } from "@/engine/Engine";
import { Entity, Floater, GoalView } from "@/engine/types";
import { useEffect, useRef, useState } from "react";
import { useWindowDimensions } from "react-native";

export function useGameLoop(paused: boolean, levelIndex = 0) {

    const { width, height } = useWindowDimensions()
    const engine = useRef(new Engine(levelIndex)).current
    const [snapshot, setSnapshot] = useState({
        entities: [] as Entity[],
        money: engine.money,
        warehouse: { ...engine.warehouse },
        used: 0,
        truck: { ...engine.truck, cargo: { ...engine.truck.cargo } },
        floaters: [] as Floater[],
        goals: [] as GoalView[],
        levelTime: 0,
        levelCompleted: false,
        targetTime: engine.targetTime
    })

    const pausedRef = useRef(paused)
    pausedRef.current = paused

    useEffect(() => {
        engine.setScreen(width, height)
    }, [engine, width, height])

    useEffect(() => {
        let raf: number;
        let last = Date.now();

        const loop = () => {
            const now = Date.now()
            const dt = Math.min((now - last) / 1000, 0.05)
            last = now

            if (!pausedRef.current) {
                engine.update(dt)
            }

            setSnapshot({
                entities: engine.entities.map(e => ({ ...e })),
                money: engine.money,
                warehouse: { ...engine.warehouse },
                used: engine.warehouseUsed(),
                truck: { ...engine.truck, cargo: { ...engine.truck.cargo } },
                floaters: engine.floaters.map(f => ({ ...f })),
                goals: engine.goals.map(g => ({
                    ...g,
                    current: g.done ? g.amount : Math.min(engine.goalCurrent(g.type), g.amount)
                })),
                levelTime: engine.levelTime,
                levelCompleted: engine.levelComplete,
                targetTime: engine.targetTime
            })

            raf = requestAnimationFrame(loop)
        }

        raf = requestAnimationFrame(loop)
        return () => cancelAnimationFrame(raf)
    }, [engine])

    return {
        engine,
        ground: engine.ground,
        ...snapshot
    }
}