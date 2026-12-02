
export const ANIMALS = {
    chicken: { price: 50, max: 10, emoji: "🐔" }
} as const

export const PRODUCTS = {
    egg: {value: 10, size: 5, emoji: "🥚"}
} as const

export type ProductType = keyof typeof PRODUCTS

export const WAREHOUSE_CAPACITY = 20