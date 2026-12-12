import * as NavigationBar from "expo-navigation-bar"
import "../global.css"
import ProgressProvider from '@/save/ProgressContext'
import { Stack } from 'expo-router'
import { useEffect } from "react"
import { initAudio } from "@/audio/audioManager"
import { AppState, Platform } from "react-native"
import { StatusBar } from "expo-status-bar"

function hideBars() {
    if (Platform.OS !== "android") return
    NavigationBar.setVisibilityAsync("hidden").catch(() => { })
}


export default function RootLayout() {

    useEffect(() => {
        initAudio()
        hideBars()

        const sub = AppState.addEventListener("change", state => {
            if (state === "active") hideBars()
        })

        return () => sub.remove()
    }, [])

    
    return (
        <ProgressProvider>
            <StatusBar hidden/>
            <Stack screenOptions={{ 
                headerShown: false,
                animation:"fade"
            }} />
        </ProgressProvider>
    )
}
