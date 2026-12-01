import { Engine } from "@/engine/Engine";
import { Entity } from "@/engine/types";
import { useEffect, useRef, useState } from "react";

export function useGameLoop() {
    const engine = useRef(new Engine()).current
    const [snapshot, setSnapshot] = useState<{ entities: Entity[]; money: number }>({
        entities: [],
        money: engine.money
    })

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
                money: engine.money
            })

            raf = requestAnimationFrame(loop)
        }

        engine.addChicken();
        raf = requestAnimationFrame(loop)
        return () => cancelAnimationFrame(raf)
    }, [engine])

    return { engine, ...snapshot }
}