import { AnimalType, FactoryType, GoalType, ProductType } from "./config";

export type Entity = {
    id: number;
    type: AnimalType | ProductType;
    x: number;
    y: number;
    vx: number;
    vy: number;
    timer: number;      // time for product or spoil it

    // movement
    state?: "idel" | "walking";
    tx?: number;        // target pos x
    ty?: number;        // target pos y
    wait?: number;
    speed?: number;
    facing?: 1 | -1;    // 1 = right, -1 = left
    bobPhase?: number;

    age?: number;
}

export type Truck = {
    status: "waiting" | "away"
    cargo: Record<ProductType, number>
    timeLeft: number
    pendingMoney: number
    capacity: number
    tripTime: number
}

export type Floater = {
    id: number
    text: string
    x: number
    y: number
    age: number
}

export type GoalState = {
    type: GoalType
    amount: number
    done: boolean
}

export type GoalView = GoalState & { current: number }

export type FactoryState = {
    type: FactoryType
    owned: boolean
    level: number
    processing: boolean
    timeLeft: number
    batch: number
}

export type GameEvent = "truckArrive" | "factoryDone" | "levelComplete" | "spawn" | "buy"


// ********** Save types ****************

export type Settings = {
    sound: boolean
    music: boolean
}

export type SaveData = {
    version: number
    stars: Record<number, number>   // level id , stars
    settings: Settings
}