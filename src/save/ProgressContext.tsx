import { SaveData, Settings } from '@/engine/types'
import React, { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { loadSave, resetSave, writeSave } from './storge'
import { withLevelResult, withSetting } from './progress'
import { setMusicEnabled, setSoundEnabled } from '@/audio/audioManager'

type ProgressValue = {
    save: SaveData
    completeLevel: (leveId: number, stars: number) => void
    resetProgress: () => Promise<void>
    setSetting: (key: keyof Settings, value: boolean) => void;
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

    const setSetting = useCallback((key: keyof Settings, value: boolean) => {
        if (!saveRef.current) return;
        const next = withSetting(saveRef.current, key, value);
        saveRef.current = next;
        setSave(next);
        writeSave(next);
    }, []);

    const resetProgress = useCallback(async () => {
        const fresh = await resetSave()
        saveRef.current = fresh
        setSave(fresh)
    }, [])

    useEffect(() => {
        if (!save) return;
        setSoundEnabled(save.settings.sound);
        setMusicEnabled(save.settings.music);
    }, [save?.settings.sound, save?.settings.music]);

    if (!save) return null

    return (
        <ProgressContext.Provider value={{ save, completeLevel, resetProgress, setSetting }}>
            {children}
        </ProgressContext.Provider>
    )
}

export function useProgress() {
    const ctx = useContext(ProgressContext)
    if (!ctx) throw new Error("useProgress must be used inside ProgressProvider");
    return ctx;
}
