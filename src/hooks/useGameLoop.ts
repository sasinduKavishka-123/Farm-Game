import { Engine } from "@/engine/Engine";
import { Entity, Floater } from "@/engine/types";
import { useEffect, useRef, useState } from "react";
import { useWindowDimensions } from "react-native";

export function useGameLoop() {
    const { width, height } = useWindowDimensions()
    const engine = useRef(new Engine()).current
    const [snapshot, setSnapshot] = useState({
        entities: [] as Entity[],
        money: engine.money,
        warehouse: { ...engine.warehouse },
        used: 0,
        truck: { ...engine.truck, cargo: { ...engine.truck.cargo } },
        floaters: [] as Floater[]
    })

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

            engine.update(dt)
            setSnapshot({
                entities: engine.entities.map(e => ({ ...e })),
                money: engine.money,
                warehouse: { ...engine.warehouse },
                used: engine.warehouseUsed(),
                truck: { ...engine.truck, cargo: { ...engine.truck.cargo } },
                floaters: engine.floaters.map(f => ({...f}))
            })

            raf = requestAnimationFrame(loop)
        }

        // engine.addChicken();
        raf = requestAnimationFrame(loop)
        return () => cancelAnimationFrame(raf)
    }, [engine])

    return {
        engine,
        ground: engine.ground,
        ...snapshot
    }
}