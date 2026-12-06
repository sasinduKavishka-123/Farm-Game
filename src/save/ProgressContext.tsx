import { SaveData } from '@/engine/types'
import React, { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { loadSave, resetSave, writeSave } from './storge'
import { withLevelResult } from './progress'

type ProgressValue = {
    save: SaveData
    completeLevel: (leveId: number, stars: number) => void
    resetProgress: () => Promise<void>
}

const ProgressContext = createContext<ProgressValue | null>(null)

export default function ProgressProvider({ children }: { children: ReactNode }) {
    const [save, setSave] = useState<SaveData | null>(null)
    const saveRef = useRef<SaveData | null>(null)

    useEffect(() => {
        let cancelled = false
        loadSave().then(s => {
            if (cancelled) return
            saveRef.current = s
            setSave(s)
        })
        return () => { cancelled = true }
    }, [])

    const completeLevel = useCallback((levelId: number, stars: number) => {
        if (!saveRef.current) return
        const next = withLevelResult(saveRef.current, levelId, stars)
        saveRef.current = next
        setSave(next)
        writeSave(next)
    }, [])

    const resetProgress = useCallback(async () => {
        const fresh = await resetSave()
        saveRef.current = fresh
        setSave(fresh)
    }, [])


    if (!save) return null

    return (
        <ProgressContext.Provider value={{ save, completeLevel, resetProgress }}>
            {children}
        </ProgressContext.Provider>
    )
}

export function useProgress() {
    const ctx = useContext(ProgressContext)
    if (!ctx) throw new Error("useProgress must be used inside ProgressProvider");
    return ctx;
}
