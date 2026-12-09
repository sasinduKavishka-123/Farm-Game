import { SaveData, Settings } from "@/engine/types"
import AsyncStorage from "@react-native-async-storage/async-storage"


const KEY = "farm-game-save"
const VERSION = 1

export const defaultSettings = (): Settings=> ({sound: true, music: true})

export const defaultSave = (): SaveData => ({
    version: VERSION,
    stars: {},
    settings: defaultSettings()
})

export async function loadSave(): Promise<SaveData> {
    try {
        const raw = await AsyncStorage.getItem(KEY)
        if (!raw) return defaultSave()

        const parsed = JSON.parse(raw)
        return {
            ...defaultSave(),
            stars: { ...(parsed?.stars ?? {}) },
            settings: {...defaultSettings(), ...(parsed?.settings ?? {})},
            version: VERSION
        }
    }
    catch {
        return defaultSave()
    }
}

export async function writeSave(data:SaveData): Promise<void> {
    try{
        await AsyncStorage.setItem(KEY, JSON.stringify(data))
    }
    catch{

    }
}

export async function resetSave(): Promise<SaveData> {
    try{
        await AsyncStorage.removeItem(KEY)
    }
    catch{

    }

    return defaultSave()
}