
export const ANIMALS = {
    chicken: { price: 50, max: 10, emoji: "🐔" }
} as const

export const PRODUCTS = {
    egg: {value: 10, size: 1, emoji: "🥚"}
} as const

export type ProductType = keyof typeof PRODUCTS

export const WAREHOUSE_CAPACITY = 20
export const TRUCK_CAPACITY = 10
export const TRIP_TIME = 5
export const FLOTER_TIME = 1.2

export const START_MONEY = 100