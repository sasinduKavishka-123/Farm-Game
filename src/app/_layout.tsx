import * as NavigationBar from "expo-navigation-bar"
import "../global.css"
import ProgressProvider from '@/save/ProgressContext'
import { Stack } from 'expo-router'
import { useEffect } from "react"
import { initAudio } from "@/audio/audioManager"

export default function RootLayout() {

    useEffect(() => {
        NavigationBar.setVisibilityAsync("hidden")
        initAudio()
    }, [])

    return (
        <ProgressProvider>
            <Stack screenOptions={{ headerShown: false }} />
        </ProgressProvider>
    )
}
