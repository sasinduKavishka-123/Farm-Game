
export const ANIMALS = {
    chicken: { price: 50, max: 10, emoji: "🐔" }
} as const

export const PRODUCTS = {
    egg: { value: 10, size: 1, emoji: "🥚" }
} as const

export type ProductType = keyof typeof PRODUCTS

export const WAREHOUSE_CAPACITY = 20
export const TRUCK_CAPACITY = 10
export const TRIP_TIME = 5
export const FLOTER_TIME = 1.2

export const START_MONEY = 100

export type GoalType = "eggs" | "chickens" | "money"
export type GoalDef = { type: GoalType; amount: number }

export type LevelDef = {
    id: number
    goals: GoalDef[]
    targetTime: number
}

export const GOAL_INFO: Record<GoalType, { emoji: string }> = {
    eggs: { emoji: "🥚" },
    chickens: { emoji: "🐔" },
    money: { emoji: "💵" }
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
    }
]