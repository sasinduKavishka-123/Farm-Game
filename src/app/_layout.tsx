import ProgressProvider from '@/save/ProgressContext'
import { Stack } from 'expo-router'

export default function RootLayout() {
    return (
        <ProgressProvider>
            <Stack screenOptions={{ headerShown: false }} />
        </ProgressProvider>
    )
}
