import { play } from "@/audio/audioManager";
import { Engine } from "@/engine/Engine";
import { Entity, Floater, GoalView } from "@/engine/types";
import { useCallback, useEffect, useRef, useState } from "react";
import { useWindowDimensions } from "react-native";

const HUD_INTERVAL = 150

export function useGameLoop(paused: boolean, levelIndex = 0) {
    const { width, height } = useWindowDimensions()

    const engineRef = useRef<Engine | null>(null)
    if (!engineRef.current) engineRef.current = new Engine(levelIndex)
    const engine = engineRef.current

    const pausedRef = useRef(paused)
    pausedRef.current = paused

    const listeners = useRef(new Set<() => void>()).current
    const subscribe = useCallback((fn: () => void) => {
        listeners.add(fn)
        return () => {
            listeners.delete(fn)
        }
    }, [listeners])

    const makeHud = () => ({
        ground: { ...engine.ground },
        money: engine.money,
        warehouse: { ...engine.warehouse },
        used: engine.warehouseUsed(),
        truck: { ...engine.truck, cargo: { ...engine.truck.cargo } },
        factories: engine.factories.map(f => ({ ...f })),
        goals: engine.goals.map(g => ({
            ...g,
            current: g.done ? g.amount : Math.min(engine.goalCurrent(g.type), g.amount)
        })) as GoalView[],
        counts: {
            chicken: engine.count("chicken"),
            sheep: engine.count("sheep"),
            cow: engine.count("cow")
        },
        levelTime: engine.levelTime,
        levelCompleted: engine.levelComplete,
        targetTime: engine.targetTime,
        warehouseLevel: engine.warehouseLevel,
        truckLevel: engine.truckLevel,
        capacity: engine.capacity,
    })

    const [hud, setHud] = useState(makeHud)

    useEffect(() => {
        engine.setScreen(width, height)
        console.log("w:"+ width, "h :"+ height)
        setHud(makeHud())
    }, [engine, width, height])

    useEffect(() => {
        let raf: number
        let last = Date.now()
        let lastHud = 0

        const loop = () => {
            const now = Date.now()
            const dt = Math.min((now - last) / 1000, 0.05)
            last = now

            if (!pausedRef.current) {
                engine.update(dt)
                for (const ev of engine.drainEvents()) {
                    if (ev === "truckArrive") { play("truckArrive") }
                    else if (ev === "factoryDone") { play("factoryDone") }
                    else if (ev === "levelComplete") { play("levelComplete") }
                    else if (ev === "spawn") { play("spawn") }
                    else if (ev === "buy") { play("buy") }
                }
                listeners.forEach(fn => fn())
            }

            if ((now - lastHud) >= HUD_INTERVAL) {
                lastHud = now
                setHud(makeHud())
            }

            raf = requestAnimationFrame(loop)
        }

        engine.spawnStartAnimals()

        raf = requestAnimationFrame(loop)
        return () => cancelAnimationFrame(raf)

    }, [engine])

    return { engine, subscribe, ...hud }
}