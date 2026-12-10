import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { pauseMusic, playMusic, resumeMusic } from "./audioManager";
import { AppState } from "react-native";

export function useMenuMusic() {
    useFocusEffect(
        useCallback(() => {
            playMusic("menu")

            const sub = AppState.addEventListener("change", state => {
                if (state === "active") resumeMusic()
                else pauseMusic()
            })
            return () => sub.remove()
        }, [])
    )
}