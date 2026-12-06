import * as NavigationBar from "expo-navigation-bar"
import "../global.css"
import ProgressProvider from '@/save/ProgressContext'
import { Stack } from 'expo-router'
import { StatusBar } from "expo-status-bar"
import { useEffect } from "react"

export default function RootLayout() {

    useEffect(() => {
        NavigationBar.setVisibilityAsync("hidden")
    }, [])

    return (
        <ProgressProvider>
            <Stack screenOptions={{ headerShown: false }} />
        </ProgressProvider>
    )
}
