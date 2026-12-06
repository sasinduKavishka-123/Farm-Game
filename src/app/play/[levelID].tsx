import { LEVELS } from "@/engine/config"
import GameScreen from "@/screens/GameScreen"
import { useLocalSearchParams } from "expo-router"

const Play = () => {
    const { levelId } = useLocalSearchParams<{ levelId: string }>()
    const found = LEVELS.findIndex(l => l.id === Number(levelId))
    const levelIndex = found >= 0 ? found : 0

    return <GameScreen key={levelIndex} levelIndex={levelIndex} />
}

export default Play