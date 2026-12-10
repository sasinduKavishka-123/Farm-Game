
import { playMusic } from "@/audio/audioManager";
import {
    ANIMALS, PRODUCTS, ProductType, FLOTER_TIME, START_MONEY, LEVELS, GoalType, emptyStock, AnimalType,
    isAnimal, isProduct, FACTORY_ORDER, FactoryType, FACTORY_W, FACTORY_GAP, FACTORY_H, FACTORIES,
    batchSize, OUTPUT_SPREAD, MAX_FACTORY_LEVEL, nextUpgradeCost, warehouseCapacity, truckCapacity,
    truckTripTime, MAX_BUILDING_LEVEL, nextWarehouseCost, nextTruckCost,
    FACTORY_SIDE_GAP,
    FACTORY_TOP_MIN
} from "./config";
import { Entity, FactoryState, Floater, GameEvent, GoalState, Truck } from "./types";

export class Engine {
    entities: Entity[] = []
    money = START_MONEY
    time = 0
    private nextId = 1
    width = 0
    height = 0
    spriteSize = 32 + 10
    ground = { x: 0, y: 0, w: 0, h: 0 }

    warehouse: Record<ProductType, number> = emptyStock()
    truck: Truck = {
        status: "waiting",
        cargo: emptyStock(),
        timeLeft: 0,
        pendingMoney: 0,
        capacity: truckCapacity(1),
        tripTime: truckTripTime(1)
    }

    warehouseLevel = 1
    truckLevel = 1
    capacity = warehouseCapacity(1)

    floaters: Floater[] = []

    levelIndex: number = 0
    collected: Record<ProductType, number> = emptyStock()
    levelTime = 0
    levelComplete = false
    goals: GoalState[] = []
    factories: FactoryState[] = []

    events: GameEvent[] = []

    private emit(e: GameEvent) {
        this.events.push(e)
    }

    drainEvents(): GameEvent[] {
        const out = this.events
        this.events = []
        return out
    }

    constructor(levelIndex = 0) {
        this.levelIndex = levelIndex
        this.money = LEVELS[levelIndex].startMoney ?? START_MONEY
        this.goals = this.buildGoals()
        this.factories = this.buildFactories()
    }

    get targetTime() {
        return LEVELS[this.levelIndex].targetTime
    }

    private buildFactories(): FactoryState[] {
        const enabled = LEVELS[this.levelIndex].factories ?? []

        return FACTORY_ORDER.filter(t => enabled.includes(t)).map(type => ({
            type,
            owned: false,
            level: 1,
            processing: false,
            timeLeft: 0,
            batch: 0
        }))
    }

    spawnStartAnimals() {
        const start = LEVELS[this.levelIndex].startAnimals ?? {}
        for (const key in start) {
            const type = key as AnimalType
            const n = start[type] ?? 0
            for (let i = 0; i < n; i++) {
                this.addAnimal(type)
            }
        }
    }

    factoryRect(type: FactoryType) {
        const n = this.factories.length
        const index = this.factories.findIndex(f => f.type === type)
        const totalH = n * FACTORY_H + (n - 1) * FACTORY_GAP
        const g = this.ground
        const top = Math.max(FACTORY_TOP_MIN, g.y + g.h / 2 - totalH / 2)
        return {
            x: g.x - FACTORY_W - FACTORY_SIDE_GAP,
            y: top + index * (FACTORY_H + FACTORY_GAP),
            w: FACTORY_W,
            h: FACTORY_H
        }
    }

    buyFactory(type: FactoryType): boolean {
        const f = this.factories.find(x => x.type === type)
        if (!f || f.owned) return false
        if (this.money < FACTORIES[type].price) return false

        this.money -= FACTORIES[type].price
        f.owned = true
        return true
    }

    upgradeFactory(type: FactoryType): boolean {
        const f = this.factories.find(x => x.type === type)
        if (!f || !f.owned) return false
        if (f.level >= MAX_FACTORY_LEVEL) return false

        const cost = nextUpgradeCost(type, f.level)
        if (cost === null || this.money < cost) return false

        this.money -= cost
        f.level += 1

        const rect = this.factoryRect(type)
        this.addFloater(`Lv +1 ⬆️`, rect.x + 14, rect.y - 24)
        return true
    }

    upgradeWarehouse(): boolean {
        if (this.warehouseLevel >= MAX_BUILDING_LEVEL) return false

        const cost = nextWarehouseCost(this.warehouseLevel)
        if (cost === null || this.money < cost) return false

        this.money -= cost
        this.warehouseLevel += 1
        this.capacity = warehouseCapacity(this.warehouseLevel)
        return true
    }

    upgradeTruck(): boolean {
        if (this.truck.status !== "waiting") return false
        if (this.truckLevel >= MAX_BUILDING_LEVEL) return false

        const cost = nextTruckCost(this.truckLevel)
        if (cost === null || this.money < cost) return false

        this.money -= cost
        this.truckLevel += 1
        this.truck.capacity = truckCapacity(this.truckLevel)
        this.truck.tripTime = truckTripTime(this.truckLevel)
        return true
    }

    tapFactory(type: FactoryType): boolean {
        const f = this.factories.find(x => x.type === type)
        if (!f || !f.owned || f.processing) return false

        const cfg = FACTORIES[type]
        const take = Math.min(batchSize(type, f.level), this.warehouse[cfg.input])
        if (take <= 0) return false

        this.warehouse[cfg.input] -= take
        f.batch = take
        f.timeLeft = cfg.processTime
        f.processing = true

        const rect = this.factoryRect(type)
        this.addFloater(`-${take} ${PRODUCTS[cfg.input].emoji}`, rect.x + 14, rect.y - 24)
        return true
    }

    updateFactories(dt: number) {
        for (const f of this.factories) {
            if (!f.processing) continue

            f.timeLeft -= dt
            if (f.timeLeft > 0) continue

            const cfg = FACTORIES[f.type]
            const rect = this.factoryRect(f.type)
            const g = this.ground

            for (let i = 0; i < f.batch; i++) {
                this.entities.push({
                    id: this.nextId++,
                    type: cfg.output,
                    x: g.x + 6 + (i % 3) * OUTPUT_SPREAD,
                    y: rect.y + 4 + Math.floor(i / 3) * (this.spriteSize + 2),
                    vx: 0,
                    vy: 0,
                    timer: PRODUCTS[cfg.output].spoilTime,
                    age: 0
                })
            }
            this.emit("factoryDone")

            f.processing = false
            f.batch = 0
            f.timeLeft = 0
        }
    }

    private buildGoals(): GoalState[] {
        return LEVELS[this.levelIndex].goals.map(g => ({
            type: g.type,
            amount: g.amount,
            done: false
        }))
    }

    goalCurrent(type: GoalType): number {
        switch (type) {
            case "eggs": return this.collected.egg
            case "wool": return this.collected.wool
            case "milk": return this.collected.milk
            case "bread": return this.collected.bread
            case "tshirt": return this.collected.tshirt
            case "cheese": return this.collected.cheese
            case "money": return this.money
            case "chickens": return this.count("chicken")
            case "sheeps": return this.count("sheep")
            case "cows": return this.count("cow")
        }
    }

    private checkGoals() {
        if (this.levelComplete) return

        for (const g of this.goals) {
            if (!g.done && this.goalCurrent(g.type) >= g.amount) {
                g.done = true
            }
        }

        if (this.goals.every(g => g.done)) {
            this.levelComplete = true
            this.emit("levelComplete")
        }
    }

    // ********** set screen resolutuion *************
    setScreen(width: number, height: number) {
        if (width === this.width && height === this.height) return

        this.width = width
        this.height = height

        const w = width * 0.5 - 10
        const h = height * 0.62 - 20
        this.ground = {
            x: (width - w) / 2 + 30,
            y: (height - h) / 2 - 12,
            w,
            h
        }

        // put entities back to ground
        for (const e of this.entities) {
            if (isAnimal(e.type)) {
                this.clampToGround(e)
                e.state = "idel"
                e.wait = 0
            }
        }
    }

    private sizeOf(e: Entity) {
        return isAnimal(e.type) ? ANIMALS[e.type].size : this.spriteSize
    }

    private clampToGround(e: Entity) {
        const g = this.ground
        const s = this.sizeOf(e)
        e.x = Math.min(Math.max(e.x, g.x), g.x + g.w - s);
        e.y = Math.min(Math.max(e.y, g.y), g.y + g.h - s);
    }

    // ********** warehouse *************
    warehouseUsed() {
        let used = 0
        for (const key in this.warehouse) {
            const type = key as ProductType
            used += this.warehouse[type] * PRODUCTS[type].size
        }
        return used
    }

    canStore(type: ProductType) {
        return this.warehouseUsed() + PRODUCTS[type].size <= this.capacity
    }

    count(type: Entity["type"]) {
        return this.entities.filter(e => e.type === type).length
    }

    // ********** Truck *************
    truckUsed() {
        let used = 0
        for (const key in this.truck.cargo) {
            const type = key as ProductType
            used += this.truck.cargo[type] * PRODUCTS[type].size
        }
        return used
    }

    cargoValue() {
        let total = 0
        for (const key in this.truck.cargo) {
            const type = key as ProductType
            total += this.truck.cargo[type] * PRODUCTS[type].value
        }
        return total
    }

    loadToTruck(type: ProductType): boolean {
        if (this.truck.status !== "waiting") return false
        if (this.warehouse[type] <= 0) return false
        if (this.truckUsed() + PRODUCTS[type].size > this.truck.capacity) return false

        this.warehouse[type] -= 1
        this.truck.cargo[type] += 1
        return true
    }

    unloadFromTruck(type: ProductType): boolean {
        if (this.truck.status !== "waiting") return false
        if (this.truck.cargo[type] <= 0) return false

        this.truck.cargo[type] -= 1
        this.warehouse[type] += 1
        return true
    }

    unloadAll() {
        if (this.truck.status !== "waiting") return false
        for (const key in this.truck.cargo) {
            const type = key as ProductType
            this.warehouse[type] += this.truck.cargo[type]
            this.truck.cargo[type] = 0
        }
    }

    sendTruck(): boolean {
        if (this.truck.status !== "waiting") return false
        if (this.truckUsed() === 0) return false

        this.truck.pendingMoney = this.cargoValue()
        for (const key in this.truck.cargo) {
            this.truck.cargo[key as ProductType] = 0
        }
        this.truck.status = "away"
        this.truck.timeLeft = this.truck.tripTime
        return true
    }

    private updateTruck(dt: number) {
        if (this.truck.status !== "away") return

        this.truck.timeLeft -= dt
        if (this.truck.timeLeft <= 0) {
            this.addFloater(`+${this.truck.pendingMoney}`, this.width / 2 + 150, 60)
            this.money += this.truck.pendingMoney
            this.truck.pendingMoney = 0
            this.truck.timeLeft = 0
            this.truck.status = "waiting"
            this.emit("truckArrive")
        }
    }

    // ************* floters *****************
    addFloater(text: string, x: number, y: number) {
        this.floaters.push({ id: this.nextId++, text, x, y, age: 0 })
    }

    // ********** Animals *************
    canByAnimal(type: AnimalType) {
        const animal = ANIMALS[type]
        return this.money >= animal.price && this.count(type) < animal.max
    }

    buyAnimal(type: AnimalType): boolean {
        if (!this.canByAnimal(type)) return false
        this.money -= ANIMALS[type].price
        const x = this.ground.x + this.ground.w / 2
        this.addAnimal(type, x, this.ground.y, true)
        return true
    }

    addAnimal(type: AnimalType, x?: number, y?: number, announce = false) {
        const g = this.ground
        const animal = ANIMALS[type]
        const s = animal.size

        this.entities.push({
            id: this.nextId++,
            type,
            x: x ?? g.x + Math.random() * (g.w - s),
            y: y ?? g.y + Math.random() * (g.h - s),
            vx: 0,
            vy: 0,
            timer: animal.productTime,
            state: "idel",
            wait: Math.random() * 2,
            speed: animal.speedMin + Math.random() * (animal.speedMax - animal.speedMin),
            facing: 1,
            bobPhase: Math.random() * Math.PI * 2,
            age: 0
        })

        if (announce) this.emit("buy")
    }

    // ********** Animal behavior ************
    private pickTarget(e: Entity, radius = 90) {
        const g = this.ground
        const s = this.sizeOf(e) * 2
        const rx = e.x + (Math.random() * 2 - 1) * radius
        const ry = e.y + (Math.random() * 2 - 1) * radius

        e.tx = Math.min(Math.max(rx, g.x), g.x + g.w - s)
        e.ty = Math.min(Math.max(ry, g.y), g.y + g.h - s)
    }

    private wander(e: Entity, dt: number) {
        if (e.state === "idel") {
            e.wait = (e.wait ?? 0) - dt
            if (e.wait <= 0) {
                this.pickTarget(e, isAnimal(e.type) ? ANIMALS[e.type].wanderRadius : 90)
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

        if (!this.levelComplete) this.levelTime += dt

        this.updateTruck(dt)
        this.updateFactories(dt)

        for (const f of this.floaters) f.age += dt
        this.floaters = this.floaters.filter(f => f.age < FLOTER_TIME)

        for (const e of [...this.entities]) {

            e.age = (e.age ?? 0) + dt

            if (isAnimal(e.type)) {
                this.wander(e, dt)
                e.timer -= dt

                if (e.timer <= 0) {
                    const animal = ANIMALS[e.type]
                    e.timer = animal.productTime
                    this.entities.push({
                        id: this.nextId++,
                        type: animal.product,
                        x: e.x,
                        y: e.y,
                        vx: 0,
                        vy: 0,
                        timer: PRODUCTS[animal.product].spoilTime,
                        age: 0
                    })
                }
            }
            else if (isProduct(e.type)) {
                e.timer -= dt
                if (e.timer <= 0) this.remove(e.id)
            }
        }

        this.checkGoals()
    }

    collect(id: number): boolean {
        const e = this.entities.find(x => x.id === id)
        if (!e || !isProduct(e.type)) return false

        const type = e.type
        if (!this.canStore(type)) return false

        this.warehouse[type] += 1
        this.collected[type] += 1
        this.addFloater(`+1 ${PRODUCTS[type].emoji}`, e.x, e.y)
        this.remove(id)
        return true
    }

    private remove(id: number) {
        this.entities = this.entities.filter(e => e.id !== id)
    }

    // ********* restart level **************
    reset() {
        this.entities = []
        this.floaters = []
        this.money = LEVELS[this.levelIndex].startMoney ?? START_MONEY
        this.time = 0
        this.nextId = 1
        this.warehouse = emptyStock()
        this.capacity = warehouseCapacity(1)
        this.truck = {
            status: "waiting",
            cargo: emptyStock(),
            timeLeft: 0,
            pendingMoney: 0,
            capacity: truckCapacity(1),
            tripTime: truckTripTime(1)
        }
        this.warehouseLevel = 1
        this.truckLevel = 1
        this.factories = this.buildFactories()
        this.spawnStartAnimals()

        this.collected = emptyStock()
        this.levelTime = 0
        this.levelComplete = false
        this.goals = this.buildGoals()

        this.events = []
        playMusic("game")
    }
}