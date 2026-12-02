
import { ANIMALS, PRODUCTS, ProductType, WAREHOUSE_CAPACITY } from "./config";
import { Entity } from "./types";

export class Engine {
    entities: Entity[] = []
    money = 100
    time = 0
    private nextId = 1
    width = 0
    height = 0
    spriteSize = 32 + 10
    ground = { x: 0, y: 0, w: 0, h: 0 }

    warehouse: Record<ProductType, number> = { egg: 0 }
    capacity = WAREHOUSE_CAPACITY

    setScreen(width: number, height: number) {
        if (width === this.width && height === this.height) return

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
            if (e.type === "chicken") {
                e.state = "idel"
                e.wait = 0
            }
        }
    }

    private clampToGround(e: Entity) {
        const g = this.ground
        const s = this.spriteSize
        e.x = Math.min(Math.max(e.x, g.x), g.x + g.w - s);
        e.y = Math.min(Math.max(e.y, g.y), g.y + g.h - s);
    }

    warehouseUsed(){
        let used = 0
        for (const key in this.warehouse){
            const type = key as ProductType
            used += this.warehouse[type] * PRODUCTS[type].size
        }
        return used
    }

    canStore(type: ProductType){
        return this.warehouseUsed() + PRODUCTS[type].size <= this.capacity
    }

    count(type: Entity["type"]) {
        return this.entities.filter(e => e.type === type).length
    }

    canBuyChicken() {
        const cfg = ANIMALS.chicken
        return this.money >= cfg.price && this.count("chicken") < cfg.max
    }

    buyChicken(): boolean {
        if (!this.canBuyChicken()) return false
        this.money -= ANIMALS.chicken.price
        this.addChicken()
        return true
    }

    addChicken() {
        const g = this.ground
        const s = this.spriteSize

        this.entities.push({
            id: this.nextId++,
            type: "chicken",
            x: g.x + Math.random() * (g.w - s),
            y: g.y + Math.random() * (g.h - s),
            vx: 0,
            vy: 0,
            timer: 5,
            state: "idel",
            wait: Math.random() * 2,
            speed: 30 + Math.random() * 20,
            facing: 1,
            bobPhase: Math.random() * Math.PI * 2,
            age: 0
        })
    }

    private pickTarget(e: Entity, radius = 90) {
        const g = this.ground
        const s = this.spriteSize
        const rx = e.x + (Math.random() * 2 - 1) * radius
        const ry = e.y + (Math.random() * 2 - 1) * radius

        e.tx = Math.min(Math.max(rx, g.x), g.x + g.w - s)
        e.ty = Math.min(Math.max(ry, g.y), g.y + g.h - s)
    }

    private wander(e: Entity, dt: number) {
        if (e.state === "idel") {
            e.wait = (e.wait ?? 0) - dt
            if (e.wait <= 0) {
                this.pickTarget(e)
                e.state = "walking"
            }
            return
        }

        //  ********* walking *********
        const dx = (e.tx ?? e.x) - e.x
        const dy = (e.ty ?? e.y) - e.y
        const dist = Math.hypot(dx, dy)
        const step = (e.speed ?? 40) * dt

        if (dist <= step) {
            e.x = e.tx ?? e.x
            e.y = e.ty ?? e.y
            e.state = "idel"
            e.wait = 1 + Math.random() * 3
        }
        else {
            e.x += (dx / dist) * step
            e.y += (dy / dist) * step
            if (Math.abs(dx) > 0.5) {
                e.facing = dx > 0 ? 1 : -1
            }
        }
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

            e.age = (e.age ?? 0) + dt

            if (e.type === "chicken") {
                this.wander(e, dt)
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
            }
            else if (e.type === "egg") {
                e.timer -= dt
                if (e.timer <= 0) this.remove(e.id)
            }
        }
    }

    collect(id: number) {
        const e = this.entities.find(x => x.id === id)
        if(!e || e.type !== "egg") return false
        
        if(!this.canStore("egg")) return false

        this.warehouse.egg += 1
        this.remove(id)
        return true
    }

    private remove(id: number) {
        this.entities = this.entities.filter(e => e.id !== id)
    }

}