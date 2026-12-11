export const PRODUCTS = {
    egg: { value: 10, size: 1, emoji: "🥚", spoilTime: 6 },
    wool: { value: 100, size: 2, emoji: "🧶", spoilTime: 8 },
    milk: { value: 500, size: 3, emoji: "🥛", spoilTime: 10 },
    bread: { value: 25, size: 2, emoji: "🍞", spoilTime: 7 },
    tshirt: { value: 250, size: 4, emoji: "👕", spoilTime: 9 },
    cheese: { value: 500, size: 5, emoji: "🧀", spoilTime: 11 },
} as const

export type ProductType = keyof typeof PRODUCTS

export const ANIMALS = {
    chicken: {
        price: 50, max: 10, emoji: "🦃", product: "egg" as ProductType,
        productTime: 5, speedMin: 30, speedMax: 50, wanderRadius: 90,
        flip: 1, size: 26
    },
    sheep: {
        price: 200, max: 6, emoji: "🐑", product: "wool" as ProductType,
        productTime: 10, speedMin: 25, speedMax: 40, wanderRadius: 80,
        flip: 1, size: 34
    },
    cow: {
        price: 500, max: 6, emoji: "🐄", product: "milk" as ProductType,
        productTime: 15, speedMin: 20, speedMax: 40, wanderRadius: 70,
        flip: 1, size: 44
    }
} as const

export type AnimalType = keyof typeof ANIMALS

export const MAX_FACTORY_LEVEL = 3

export const FACTORIES = {
    bakery: {
        name: "Bakery",
        emoji: "🍞",
        input: "egg" as ProductType,
        output: "bread" as ProductType,
        processTime: 10,
        price: 150,
        batch: [1, 3, 5],
        upgradeCost: [200, 400],
        image: require("../../assets/images/bakery.png")
    },
    tailor: {
        name: "Tailor Shop",
        emoji: "👕",
        input: "wool" as ProductType,
        output: "tshirt" as ProductType,
        processTime: 14,
        price: 500,
        batch: [1, 3, 5],
        upgradeCost: [900, 1200],
        image: require("../../assets/images/tailorShop.png")
    },
    cheese: {
        name: "Cheese Factory",
        emoji: "🧀",
        input: "milk" as ProductType,
        output: "cheese" as ProductType,
        processTime: 18,
        price: 1500,
        batch: [1, 3, 5],
        upgradeCost: [2000, 2500],
        image: require("../../assets/images/cheeseFactory.png")
    }
}

export type FactoryType = keyof typeof FACTORIES

export const FACTORY_ORDER: FactoryType[] = ["bakery", "tailor", "cheese"]

export const FACTORY_W = 70
export const FACTORY_H = 64
export const FACTORY_GAP = 12
export const FACTORY_SIDE_GAP = 22
export const FACTORY_TOP_MIN = 94
export const OUTPUT_SPREAD = 30
export const UPGRADE_H = 24;
export const UPGRADE_W = 66;
export const UPGRADE_GAP = 4;
export const FACTORY_TOTAL_H = FACTORY_H + UPGRADE_GAP + UPGRADE_H;

export const batchSize = (type: FactoryType, level: number) =>
    FACTORIES[type].batch[Math.min(Math.max(level, 1), MAX_FACTORY_LEVEL) - 1]

export const nextUpgradeCost = (type: FactoryType, level: number): number | null =>
    level >= MAX_FACTORY_LEVEL ? null : FACTORIES[type].upgradeCost[level - 1]

export const nextBatchSize = (type: FactoryType, level: number): number | null =>
    level >= MAX_FACTORY_LEVEL ? null : batchSize(type, level + 1)

export const isAnimal = (t: string): t is AnimalType => t in ANIMALS
export const isProduct = (t: string): t is ProductType => t in PRODUCTS

export function emptyStock(): Record<ProductType, number> {
    const s = {} as Record<ProductType, number>
    for (const k in PRODUCTS) s[k as ProductType] = 0
    return s
}

export const WAREHOUSE_CAPACITY = 20
export const TRUCK_CAPACITY = 10
export const TRIP_TIME = 5

export const MAX_BUILDING_LEVEL = 3
export const WAREHOUSE_UPGRADES = {
    capacity: [20, 50, 100],
    upgradeCost: [150, 300]
}
export const TRUCK_UPGRADES = {
    capacity: [20, 40, 60],
    tripTime: [15, 11, 8],
    upgradeCost: [250, 500]
}

const clampLevel = (level: number) =>
    Math.min(Math.max(level, 1), MAX_BUILDING_LEVEL);

export const warehouseCapacity = (level: number) =>
    WAREHOUSE_UPGRADES.capacity[clampLevel(level) - 1];

export const truckCapacity = (level: number) =>
    TRUCK_UPGRADES.capacity[clampLevel(level) - 1];

export const truckTripTime = (level: number) =>
    TRUCK_UPGRADES.tripTime[clampLevel(level) - 1];

export const nextWarehouseCost = (level: number): number | null =>
    level >= MAX_BUILDING_LEVEL ? null : WAREHOUSE_UPGRADES.upgradeCost[level - 1];

export const nextTruckCost = (level: number): number | null =>
    level >= MAX_BUILDING_LEVEL ? null : TRUCK_UPGRADES.upgradeCost[level - 1];

export const FLOTER_TIME = 1.2

export const START_MONEY = 100

export type GoalType =
    "eggs" | "wool" | "milk" | "bread" | "tshirt" | "cheese" |
    "chickens" | "sheeps" | "cows" | "money"

export type GoalDef = { type: GoalType; amount: number }

export const GOAL_INFO: Record<GoalType, { emoji: string }> = {
    eggs: { emoji: "🥚" },
    wool: { emoji: "🧶" },
    milk: { emoji: "🥛" },
    bread: { emoji: "🍞" },
    tshirt: { emoji: "👕" },
    cheese: { emoji: "🧀" },
    chickens: { emoji: "🦃" },
    sheeps: { emoji: "🐑" },
    cows: { emoji: "🐄" },
    money: { emoji: "🪙" }
}

export type LevelDef = {
    id: number
    goals: GoalDef[]
    targetTime: number
    startMoney?: number
    startAnimals?: Partial<Record<AnimalType, number>>
    factories?: FactoryType[]
}

export const LEVELS: LevelDef[] = [
    {
        id: 1,
        goals: [
            { type: "eggs", amount: 2 }
        ],
        targetTime: 15,     // *********** seconds,
        startMoney: 5000,
        startAnimals: {
            cow: 0
        },
        factories: ["bakery", "tailor", "cheese"]
    },
    {
        id: 2,
        goals: [
            { type: "money", amount: 300 }
        ],
        targetTime: 120
    },
    {
        id: 3,
        goals: [
            { type: "eggs", amount: 10 },
            { type: "chickens", amount: 3 },
            { type: "money", amount: 300 }
        ],
        targetTime: 180
    },
    {
        id: 4,
        goals: [
            { type: "sheeps", amount: 2 },
            { type: "wool", amount: 5 },
            { type: "money", amount: 800 },
        ],
        targetTime: 300,
    },
    {
        id: 5,
        goals: [
            { type: "cows", amount: 3 },
            { type: "wool", amount: 8 },
            { type: "money", amount: 1500 },
        ],
        targetTime: 360,
    },
    {
        id: 6,
        goals: [
            { type: "cows", amount: 2 },
            { type: "milk", amount: 6 },
            { type: "money", amount: 2000 },
        ],
        targetTime: 420,
    },
    {
        id: 7,
        goals: [
            { type: "milk", amount: 15 },
            { type: "eggs", amount: 30 },
            { type: "money", amount: 3000 },
        ],
        targetTime: 480,
    }
]