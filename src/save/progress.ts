import { SaveData, Settings } from "@/engine/types";


export function getStars(save: SaveData, levelId: number): number{
    return save.stars[levelId] ?? 0
}

export function isUnlocked(save: SaveData, levelId: number): boolean{
    if(levelId<=1) return true
    return getStars(save, levelId-1) >= 1
}

export function withLevelResult(save: SaveData, levelId: number,stars: number): SaveData{
    const best = Math.max(getStars(save, levelId), stars)
    return {...save, stars: {...save.stars, [levelId]:best}}
}

export function withSetting(save: SaveData, key: keyof Settings, value: boolean): SaveData {
  return { ...save, settings: { ...save.settings, [key]: value } };
}