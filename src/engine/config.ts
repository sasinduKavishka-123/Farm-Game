export const PRODUCTS = {
    egg: { value: 10, size: 1, emoji: "🥚", spoilTime: 8 },
    wool: { value: 100, size: 3, emoji: "🧶", spoilTime: 10 },
    milk: { value: 500, size: 5, emoji: "🥛", spoilTime: 12 },
} as const

export type ProductType = keyof typeof PRODUCTS

export const ANIMALS = {
    chicken: {
        price: 50, max: 10, emoji: "🐔", product: "egg" as ProductType,
        productTime: 5, speedMin: 30, speedMax: 50, wanderRadius: 90,
        flip: 1
    },
    sheep: {
        price: 200, max: 6, emoji: "🐑", product: "wool" as ProductType,
        productTime: 10, speedMin: 25, speedMax: 40, wanderRadius: 80,
        flip: 1
    },
    cow: {
        price: 500, max: 6, emoji: "🐄", product: "milk" as ProductType,
        productTime: 15, speedMin: 20, speedMax: 40, wanderRadius: 70,
        flip: 1
    }
} as const

export type AnimalType = keyof typeof ANIMALS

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
export const FLOTER_TIME = 1.2

export const START_MONEY = 1000

export type GoalType = "eggs" | "wool" | "milk" | "chickens" | "sheeps" | "cows" | "money"
export type GoalDef = { type: GoalType; amount: number }

export type LevelDef = {
    id: number
    goals: GoalDef[]
    targetTime: number
}

export const GOAL_INFO: Record<GoalType, { emoji: string }> = {
    eggs: { emoji: "🥚" },
    wool: { emoji: "🧶" },
    milk: { emoji: "🥛" },
    chickens: { emoji: "🐔" },
    sheeps: { emoji: "🐑" },
    cows: { emoji: "🐄" },
    money: { emoji: "🪙" }
}

export const LEVELS: LevelDef[] = [
    {
        id: 1,
        goals: [
            { type: "eggs", amount: 1 }
        ],
        targetTime: 15     // *********** seconds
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