
import { Entity } from "./types";

export class Engine {
    entities: Entity[] = []
    money = 100
    time = 0
    private nextId = 1
    width = 640
    height = 360
    spriteSize = 32
    ground = { x: 0, y: 0, w: 0, h: 0 }

    setScreen(width: number, height: number) {
        this.width = width
        this.height = height

        const w = width * 0.5
        const h = height * 0.7
        this.ground = {
            x: (width - w) / 2,
            y: (height - h) / 2 + 10,
            w,
            h
        }

        // put entities back to ground
        for (const e of this.entities) {
            this.clampToGround(e)
        }
    }

    private clampToGround(e: Entity) {
        const g = this.ground
        const s = this.spriteSize
        e.x = Math.min(Math.max(e.x, g.x), g.x + g.w - s);
        e.y = Math.min(Math.max(e.y, g.y), g.y + g.h - s);
    }

    addChicken() {
        this.entities.push({
            id: this.nextId++,
            type: "chicken",
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: (Math.random() - 0.5) * 50,
            vy: (Math.random() - 0.5) * 50,
            timer: 5
        })
    }

    update(dt: number) {
        this.time += dt
        const g = this.ground
        const s = this.spriteSize

        const minX = g.x
        const maxX = g.x + g.w - s

        const minY = g.y
        const maxY = g.y + g.h - s

        for (const e of [...this.entities]) {
            if (e.type === "chicken") {
                e.x += e.vx * dt
                e.y += e.vy * dt

                if (e.x < minX) { e.x = minX; e.vx = Math.abs(e.vx); }
                if (e.x > maxX) { e.x = maxX; e.vx = -Math.abs(e.vx); }
                if (e.y < minY) { e.y = minY; e.vy = Math.abs(e.vy); }
                if (e.y > maxY) { e.y = maxY; e.vy = -Math.abs(e.vy); }

                e.timer -= dt
                if (e.timer <= 0) {
                    e.timer = 5
                    this.entities.push({
                        id: this.nextId++,
                        type: "egg",
                        x: e.x,
                        y: e.y,
                        vx: 0,
                        vy: 0,
                        timer: 8       // spoil time
                    })
                }
            } else if (e.type === "egg") {
                e.timer -= dt
                if (e.timer <= 0) this.remove(e.id)
            }
        }
    }

    collect(id: number) {
        const e = this.entities.find(x => x.id === id)
        if (e?.type === "egg") {
            this.money += 10
            this.remove(id)
        }
    }

    private remove(id: number) {
        this.entities = this.entities.filter(e => e.id !== id)
    }

}