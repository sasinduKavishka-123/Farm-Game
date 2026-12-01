
import { Entity } from "./types";

export class Engine {
    entities: Entity[] = [];
    money = 100;
    time = 0;
    private nextId = 1;
    width = 200;
    height = 500;

    addChicken() {
        this.entities.push({
            id: this.nextId++,
            type: "chicken",
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: (Math.random() - 0.5) * 200,
            vy: (Math.random() - 0.5) * 200,
            timer: 5
        })
    }

    update(dt: number) {
        this.time += dt
        for (const e of [...this.entities]) {
            if (e.type === "chicken") {
                e.x += e.vx * dt
                e.y += e.vy * dt

                if (e.x < 0) { e.x = 0; e.vx = Math.abs(e.vx); }
                if (e.x > this.width) { e.x = this.width; e.vx = -Math.abs(e.vx); }
                if (e.y < 0) { e.y = 0; e.vy = Math.abs(e.vy); }
                if (e.y > this.height) { e.y = this.height; e.vy = -Math.abs(e.vy); }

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
                        timer: 10       // spoil time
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